// index.js - Standalone Background Worker
import PocketBase from 'pocketbase';
import admin from 'firebase-admin';
import cron from 'node-cron';

// ============================================================================
// CONFIGURATION
// ============================================================================
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const PB_URL = process.env.PB_URL || process.env.VITE_PB_URL || 'https://your-pocketbase-app.pockethost.io';
const PB_ADMIN_EMAIL = process.env.PB_ADMIN_EMAIL;
const PB_ADMIN_PASSWORD = process.env.PB_ADMIN_PASSWORD;

// Firebase Admin Config
const FIREBASE_SERVICE_ACCOUNT = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : null;

// Initialize Firebase Admin
if (!admin.apps.length) {
    if (FIREBASE_SERVICE_ACCOUNT) {
        admin.initializeApp({
            credential: admin.credential.cert(FIREBASE_SERVICE_ACCOUNT),
        });
        console.log('[Worker] Firebase Admin initialized.');
    } else {
        try {
            admin.initializeApp();
            console.log('[Worker] Firebase Admin initialized with default credentials.');
        } catch (e) {
            console.error("[Worker] Firebase Admin initialization failed.", e);
        }
    }
}

// ============================================================================
// LOGIC
// ============================================================================

async function checkSignals() {
    console.log(`[Worker] Starting check at ${new Date().toISOString()}`);

    try {
        // 1. Initialize PocketBase
        const pb = new PocketBase(PB_URL);
        // Authentication
        await pb.admins.authWithPassword(PB_ADMIN_EMAIL, PB_ADMIN_PASSWORD);

        // 2. Fetch PENDING signals
        const pendingSignalsList = await pb.collection('signals').getList(1, 50, {
            filter: 'status = "PENDING"',
            expand: 'user',
        });

        const signals = pendingSignalsList.items;

        if (signals.length === 0) {
            console.log('[Worker] No pending signals.');
            return;
        }

        console.log(`[Worker] Found ${signals.length} pending signals.`);

        // 3. Batch Price Fetch
        const uniquePairs = [...new Set(signals.map(s => s.pair))];
        const prices = {};

        for (const pair of uniquePairs) {
            if (!pair) continue;
            try {
                const finnhubUrl = `https://finnhub.io/api/v1/quote?symbol=${pair}&token=${FINNHUB_API_KEY}`;
                const res = await fetch(finnhubUrl);
                const data = await res.json();

                if (data && data.c) {
                    prices[pair] = data.c;
                } else {
                    console.error(`[Worker] Failed price fetch for ${pair}`, data);
                }
            } catch (err) {
                console.error(`[Worker] Error fetching price for ${pair}:`, err);
            }
        }

        // 4. Evaluate Logic
        for (const signal of signals) {
            const currentPrice = prices[signal.pair];
            if (currentPrice === undefined) continue;

            let newStatus = null;
            const tp = parseFloat(signal.tp_price);
            const sl = parseFloat(signal.sl_price);
            // SCHEMA FIX: Using 'direction' instead of 'type'
            const direction = signal.direction ? signal.direction.toUpperCase() : '';

            if (direction === 'BUY') {
                if (currentPrice >= tp) newStatus = 'WON';
                else if (currentPrice <= sl) newStatus = 'LOST';
            } else if (direction === 'SELL') {
                if (currentPrice <= tp) newStatus = 'WON';
                else if (currentPrice >= sl) newStatus = 'LOST';
            }

            if (newStatus) {
                console.log(`[Worker] Signal ${signal.id} (${signal.pair}) -> ${newStatus}. Price: ${currentPrice}`);

                // Update PocketBase
                await pb.collection('signals').update(signal.id, {
                    status: newStatus,
                    ended_at: new Date()
                });

                // Send Notification
                const user = signal.expand?.user;
                const pushToken = user?.push_token;

                if (pushToken) {
                    const messageValues = {
                        WON: { title: '✅ Hedef Başarıldı (TP)', body: `${signal.pair} işlemi hedefine ulaştı! Fiyat: ${currentPrice}` },
                        LOST: { title: '🛑 Stop Oldu (SL)', body: `${signal.pair} işlemi stop seviyesine geldi. Fiyat: ${currentPrice}` }
                    };

                    const msgContent = messageValues[newStatus];

                    const message = {
                        token: pushToken,
                        notification: {
                            title: msgContent.title,
                            body: msgContent.body,
                        },
                        data: {
                            signalId: signal.id,
                            type: 'SIGNAL_UPDATE',
                            status: newStatus
                        }
                    };

                    try {
                        const response = await admin.messaging().send(message);
                        console.log(`[Worker] Notification sent to ${user.id}: ${response}`);
                    } catch (err) {
                        console.error(`[Worker] Notification failed for ${user.id}:`, err);
                    }
                } else {
                    console.log(`[Worker] No token for user ${signal.user}`);
                }
            }
        }

    } catch (error) {
        console.error('[Worker] Error in job:', error);
    }
}

// ============================================================================
// SCHEDULING
// ============================================================================

console.log('[Worker] Service started. Schedule: Every 5 minutes.');

// Run immediately on start
checkSignals();

// Schedule: Every 5 minutes
cron.schedule('*/5 * * * *', () => {
    checkSignals();
});
