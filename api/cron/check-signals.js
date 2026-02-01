// check-signals.js - Backend Cron Job
import PocketBase from 'pocketbase';
import admin from 'firebase-admin';

// ============================================================================
// CONFIGURATION
// ============================================================================
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const PB_URL = process.env.PB_URL || process.env.VITE_PB_URL || 'https://your-pocketbase-app.pockethost.io';
const PB_ADMIN_EMAIL = process.env.PB_ADMIN_EMAIL;
const PB_ADMIN_PASSWORD = process.env.PB_ADMIN_PASSWORD;

// Firebase Admin Config
// Best practice: use GOOGLE_APPLICATION_CREDENTIALS env var or a JSON string in FIREBASE_SERVICE_ACCOUNT
const FIREBASE_SERVICE_ACCOUNT = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : null;

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
    if (FIREBASE_SERVICE_ACCOUNT) {
        admin.initializeApp({
            credential: admin.credential.cert(FIREBASE_SERVICE_ACCOUNT),
        });
    } else {
        // Fallback: This expects GOOGLE_APPLICATION_CREDENTIALS to be set
        try {
            admin.initializeApp();
        } catch (e) {
            console.error("Firebase Admin initialization failed. Notifications will not be sent.", e);
        }
    }
}

// Global fetch is available in Node 18+
// if (!globalThis.fetch) { ... } // Not needed for Vercel Node 18+

export default async function handler(request, response) {
    console.log('[Cron] Starting Check Signals Job...');

    try {
        // 1. Initialize PocketBase
        const pb = new PocketBase(PB_URL);
        // Authentication: We need admin rights to update any record or fetch indiscriminately
        await pb.admins.authWithPassword(PB_ADMIN_EMAIL, PB_ADMIN_PASSWORD);

        // 2. Fetch PENDING signals
        // Assuming collection is 'signals'.
        // We expand the 'user' field (which relates to 'deneme' collection) to access the push_token
        const pendingSignalsList = await pb.collection('signals').getList(1, 50, {
            filter: 'status = "PENDING"',
            expand: 'user', // Ensure this field name matches schema in PocketBase (e.g., related to 'deneme')
        });

        const signals = pendingSignalsList.items;

        if (signals.length === 0) {
            console.log('[Cron] No pending signals found.');
            return response.status(200).json({ message: 'No pending signals.' });
        }

        console.log(`[Cron] Found ${signals.length} pending signals.`);

        // 3. Batch Price Fetching
        // Changed: 'symbol' -> 'pair' per user requirement
        const uniquePairs = [...new Set(signals.map(s => s.pair))];
        const prices = {};

        for (const pair of uniquePairs) {
            if (!pair) continue;
            try {
                // Finnhub expects standard symbols (e.g., XAUUSD used as is, or OANDA:XAU_USD depending on provider)
                // Assuming 'pair' in DB (e.g. XAUUSD) matches Finnhub requirements directly
                const finnhubUrl = `https://finnhub.io/api/v1/quote?symbol=${pair}&token=${FINNHUB_API_KEY}`;
                const res = await fetch(finnhubUrl);
                const data = await res.json();

                // c is Current price
                if (data && data.c) {
                    prices[pair] = data.c;
                } else {
                    console.error(`[Cron] Failed to fetch price for ${pair}`, data);
                }
            } catch (err) {
                console.error(`[Cron] Error fetching price for ${pair}:`, err);
            }
        }

        const updates = [];
        const notificationPromises = [];

        // 4. Evaluate Logic
        for (const signal of signals) {
            // Access price using 'pair'
            const currentPrice = prices[signal.pair];
            if (currentPrice === undefined) continue;

            let newStatus = null;
            const tp = parseFloat(signal.tp_price);
            const sl = parseFloat(signal.sl_price);
            const type = signal.type ? signal.type.toUpperCase() : '';

            // Check WON/LOST
            if (type === 'BUY') {
                if (currentPrice >= tp) newStatus = 'WON';
                else if (currentPrice <= sl) newStatus = 'LOST';
            } else if (type === 'SELL') {
                if (currentPrice <= tp) newStatus = 'WON';
                else if (currentPrice >= sl) newStatus = 'LOST';
            }

            if (newStatus) {
                console.log(`[Cron] Updating Signal ${signal.id}: ${signal.pair} -> ${newStatus}`);

                // Update PocketBase with Status AND Ended At date
                updates.push(pb.collection('signals').update(signal.id, {
                    status: newStatus,
                    ended_at: new Date() // NEW: Timestamp when the signal outcome was decided
                }));

                // Send Notification
                // 'user' field expands to a record in 'deneme' collection
                const user = signal.expand?.user;
                const pushToken = user?.push_token; // Assuming 'push_token' exists in 'deneme'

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

                    notificationPromises.push(
                        admin.messaging().send(message)
                            .then(res => console.log(`[Cron] Notification sent to ${user.id}:`, res))
                            .catch(err => console.error(`[Cron] Msg Error for ${user.id}:`, err))
                    );
                } else {
                    console.log(`[Cron] No push token found for user ${signal.user}`);
                }
            }
        }

        await Promise.all(updates);
        await Promise.all(notificationPromises);

        return response.status(200).json({
            message: 'Signals checked successfully',
            checked: signals.length,
            updated: updates.length,
            notifications: notificationPromises.length
        });

    } catch (error) {
        console.error('[Cron] Critical Error:', error);
        return response.status(500).json({ error: error.message });
    }
}
