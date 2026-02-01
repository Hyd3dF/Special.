import { vercelAdapter } from '../utils/vercel-adapter.js';
import { createHash } from 'crypto';
import path from 'path';
import 'dotenv/config';

// BlockBee API Configuration
const BLOCKBEE_API_KEY = process.env.BLOCKBEE_API_KEY;

// NocoDB Configuration for updating user subscription
const NC_BASE_URL = process.env.NC_BASE_URL || process.env.VITE_NC_BASE_URL;
const NC_BASE_ID = process.env.NC_BASE_ID || process.env.VITE_NC_BASE_ID;
const NC_API_KEY = process.env.NC_API_KEY || process.env.VITE_NC_API_KEY;
const NC_TABLE_ID = process.env.NC_TABLE_ID || process.env.VITE_NC_TABLE_ID;
const NC_VERIFIED_USERS_TABLE_ID = process.env.NC_VERIFIED_USERS_TABLE_ID || process.env.VITE_NC_VERIFIED_USERS_TABLE_ID;
const NC_VERIFIED_USERS_TABLE_NAME = process.env.NC_VERIFIED_USERS_TABLE_NAME || process.env.VITE_NC_VERIFIED_USERS_TABLE_NAME || 'verified_users';
const VERIFIED_USERS_TABLE_REF = NC_VERIFIED_USERS_TABLE_ID || NC_VERIFIED_USERS_TABLE_NAME;

// In-memory store for processed webhooks (idempotency)
const processedWebhooks = new Set();

// Rate limiting for webhook endpoint
const webhookRateLimits = new Map();
const WEBHOOK_RATE_WINDOW = 60 * 1000; // 1 minute
const WEBHOOK_RATE_MAX = 50; // Max 50 webhooks per minute (reasonable for high traffic)

/**
 * JSON response helper
 */
function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        },
        body: typeof body === 'string' ? body : JSON.stringify(body)
    };
}

/**
 * Case-insensitive header lookup
 */
function getHeader(headers, name) {
    if (!headers) {
        return '';
    }
    const direct = headers[name];
    if (direct) {
        return direct;
    }
    const lowered = name.toLowerCase();
    const matchKey = Object.keys(headers).find((key) => key.toLowerCase() === lowered);
    return matchKey ? headers[matchKey] : '';
}

/**
 * Get client IP
 */
function getClientIp(event) {
    const headers = event.headers || {};
    return headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        headers['x-real-ip'] ||
        'unknown';
}

/**
 * Check webhook rate limit
 */
function checkWebhookRateLimit(ip) {
    const now = Date.now();
    const record = webhookRateLimits.get(ip);

    if (!record || now - record.windowStart > WEBHOOK_RATE_WINDOW) {
        webhookRateLimits.set(ip, { windowStart: now, count: 1 });
        return true;
    }

    if (record.count >= WEBHOOK_RATE_MAX) {
        return false;
    }

    record.count++;
    return true;
}

/**
 * Verify webhook signature from BlockBee
 * BlockBee uses a specific signature verification method
 */
function verifyWebhookSignature(body, signature) {
    if (!BLOCKBEE_API_KEY || !signature) {
        return false;
    }

    // BlockBee signature verification
    const expectedSignature = createHash('sha256')
        .update(JSON.stringify(body) + BLOCKBEE_API_KEY)
        .digest('hex');

    // Constant-time comparison to prevent timing attacks
    if (signature.length !== expectedSignature.length) {
        return false;
    }

    let result = 0;
    for (let i = 0; i < signature.length; i++) {
        result |= signature.charCodeAt(i) ^ expectedSignature.charCodeAt(i);
    }

    return result === 0;
}

/**
 * Build where candidates for NocoDB queries
 */
function buildWhereCandidates(field, value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) {
        return [];
    }
    const safeDouble = trimmed.replace(/"/g, '\\"');
    const safeSingle = trimmed.replace(/'/g, "\\'");

    return [
        `(${field},eq,${trimmed})`,
        `(${field},eq,"${safeDouble}")`,
        `(${field},eq,'${safeSingle}')`
    ];
}

/**
 * Update user record in NocoDB
 */
async function patchUserRecord(url, updateData) {
    const response = await fetch(url, {
        method: 'PATCH',
        headers: {
            'xc-token': NC_API_KEY,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
    });

    if (!response.ok) {
        throw new Error('Failed to update user record');
    }
}

/**
 * Find verified user record
 */
async function findVerifiedUserRecord(userId, username) {
    if (!NC_BASE_URL || !NC_API_KEY || !VERIFIED_USERS_TABLE_REF) {
        return null;
    }

    const url = `${NC_BASE_URL}/api/v2/tables/${VERIFIED_USERS_TABLE_REF}/records`;
    const candidates = [
        ...buildWhereCandidates('userId', userId),
        ...buildWhereCandidates('username', username)
    ];

    for (const where of candidates) {
        try {
            const response = await fetch(`${url}?where=${encodeURIComponent(where)}&limit=1`, {
                headers: {
                    'xc-token': NC_API_KEY,
                    'Content-Type': 'application/json'
                }
            });
            const result = await response.json();
            const record = result?.list?.[0];
            if (record) {
                return record;
            }
        } catch (error) {
            // Ignore and try next candidate
        }
    }

    return null;
}

/**
 * Upsert verified user record for red tick
 */
async function upsertVerifiedUser({ userId, username, plan, subscriptionStart, subscriptionEnd, paymentReference }) {
    if (!NC_BASE_URL || !NC_API_KEY || !VERIFIED_USERS_TABLE_REF || !userId) {
        return false;
    }

    const url = `${NC_BASE_URL}/api/v2/tables/${VERIFIED_USERS_TABLE_REF}/records`;
    const existing = await findVerifiedUserRecord(userId, username);
    const recordId = existing?.Id || existing?.id || existing?.or;
    const nowIso = new Date().toISOString();
    const redTickGrantedAt = existing?.red_tick_granted_at || existing?.redTickGrantedAt || nowIso;
    const subscriptionStartIso = subscriptionStart instanceof Date ? subscriptionStart.toISOString() : nowIso;
    const subscriptionEndIso = subscriptionEnd instanceof Date ? subscriptionEnd.toISOString() : undefined;

    const payload = {
        ...(recordId ? { Id: recordId } : {}),
        userId,
        username: username || '',
        badgeType: 'red',
        isApproved: true,
        plan: plan || 'premium',
        red_tick_granted_at: redTickGrantedAt,
        subscription_start_at: subscriptionStartIso,
        subscription_status: 'active',
        last_renewed_at: subscriptionStartIso,
        ...(subscriptionEndIso ? { subscription_end_at: subscriptionEndIso } : {}),
        ...(paymentReference ? { payment_reference: paymentReference } : {})
    };

    const method = recordId ? 'PATCH' : 'POST';
    const response = await fetch(url, {
        method,
        headers: {
            'xc-token': NC_API_KEY,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    return response.ok;
}

/**
 * Update user subscription status in NocoDB
 */
async function updateUserSubscription(userId, plan, paymentDetails) {
    if (!NC_BASE_URL || !NC_BASE_ID || !NC_API_KEY || !NC_TABLE_ID) {
        console.error('[BlockBee Webhook] NocoDB configuration missing');
        return false;
    }

    try {
        const url = `${NC_BASE_URL}/api/v2/tables/${NC_TABLE_ID}/records`;

        // First, find the user by ID
        const findUrl = `${url}?where=(or,eq,${userId})~or(Id,eq,${userId})`;
        const findResponse = await fetch(findUrl, {
            headers: {
                'xc-token': NC_API_KEY,
                'Content-Type': 'application/json'
            }
        });

        const findResult = await findResponse.json();
        const user = findResult?.list?.[0];

        if (!user) {
            console.error(`[BlockBee Webhook] User not found: ${userId}`);
            return false;
        }
        const userRecordId = user.Id || user.id || user.or;
        if (!userRecordId) {
            console.error(`[BlockBee Webhook] Missing user record id: ${userId}`);
            return false;
        }

        // Calculate subscription expiry (30 days from now)
        const subscriptionStart = new Date();
        const subscriptionExpiry = new Date(subscriptionStart.getTime() + 30 * 24 * 60 * 60 * 1000);

        // Update user with subscription info
        const updateData = {
            Id: userRecordId,
            subscription_plan: plan,
            subscription_status: 'active',
            subscription_expires: subscriptionExpiry.toISOString(),
            subscription_end_date: subscriptionExpiry.toISOString(),
            last_payment_date: subscriptionStart.toISOString(),
            last_payment_invoice: paymentDetails.payment_id || paymentDetails.txid,
            last_payment_id: paymentDetails.payment_id,
            last_payment_amount: paymentDetails.paid_amount,
            last_payment_coin: paymentDetails.paid_coin
        };

        try {
            await patchUserRecord(url, updateData);
        } catch (error) {
            console.error('[BlockBee Webhook] Failed to update user subscription');
            return false;
        }

        const isPremiumPlan = String(plan || '').trim().toLowerCase() === 'premium';
        if (isPremiumPlan) {
            const premiumPayloads = [
                {
                    isPremium: true,
                    premiumStartDate: subscriptionStart.toISOString(),
                    premiumEndDate: subscriptionExpiry.toISOString(),
                    hasRedTick: true
                },
                {
                    is_premium: true,
                    premium_start_date: subscriptionStart.toISOString(),
                    premium_end_date: subscriptionExpiry.toISOString(),
                    has_red_tick: true
                }
            ];

            for (const payload of premiumPayloads) {
                try {
                    await patchUserRecord(url, { Id: userRecordId, ...payload });
                    break;
                } catch (error) {
                    console.warn('[BlockBee Webhook] Premium flag update failed, retrying with fallback fields');
                }
            }

            try {
                await upsertVerifiedUser({
                    userId: String(userId),
                    username: user.username || '',
                    plan,
                    subscriptionStart,
                    subscriptionEnd: subscriptionExpiry,
                    paymentReference: paymentDetails?.payment_id || paymentDetails?.txid
                });
            } catch (error) {
                console.warn('[BlockBee Webhook] Failed to upsert verified user record');
            }
        }

        console.log(`[BlockBee Webhook] User subscription updated: ${userId} -> ${plan}`);
        return true;

    } catch (error) {
        console.error('[BlockBee Webhook] Error updating subscription:', error);
        return false;
    }
}

/**
 * Log payment event for audit trail
 */
function logPaymentEvent(eventType, details) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        eventType,
        ...details
    };

    console.log(`[BlockBee Webhook] ${eventType}:`, JSON.stringify(logEntry));

    // In production, you might want to store this in a database
    // For now, we just log to console
}

/**
 * Main webhook handler
 */
const handler = async function (event, context) {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return jsonResponse(200, { status: 'ok' });
    }

    // Accept both GET and POST (BlockBee can send either)
    if (!['GET', 'POST'].includes(event.httpMethod)) {
        return jsonResponse(405, { error: 'Method not allowed' });
    }

    const clientIp = getClientIp(event);

    // Rate limiting
    if (!checkWebhookRateLimit(clientIp)) {
        console.log(`[BlockBee Webhook] Rate limit exceeded for IP: ${clientIp}`);
        return jsonResponse(429, 'Too many requests');
    }

    try {
        // Parse webhook data
        let webhookData;

        if (event.httpMethod === 'POST') {
            webhookData = JSON.parse(event.body || '{}');
        } else {
            // GET request - data in query params
            webhookData = event.queryStringParameters || {};
        }

        if (event.httpMethod === 'POST') {
            const signature = getHeader(event.headers, 'x-signature')
                || getHeader(event.headers, 'x-blockbee-signature')
                || getHeader(event.headers, 'x-bb-signature');
            if (signature && !verifyWebhookSignature(webhookData, signature)) {
                console.warn('[BlockBee Webhook] Invalid signature');
                return jsonResponse(401, 'Invalid signature');
            }
        }

        // Get session info from query params
        const queryParams = event.queryStringParameters || {};
        const sessionToken = queryParams.session;
        const plan = queryParams.plan;
        const userId = queryParams.user_id;

        // Extract webhook payload
        const {
            is_paid,
            payment_id,
            paid_amount,
            paid_coin,
            txid,
            status,
            confirmations
        } = webhookData;

        // Log incoming webhook
        logPaymentEvent('WEBHOOK_RECEIVED', {
            ip: clientIp,
            payment_id,
            status,
            is_paid,
            session: sessionToken ? sessionToken.substring(0, 8) + '...' : 'none'
        });

        // Idempotency check - don't process same webhook twice
        if (payment_id && processedWebhooks.has(payment_id)) {
            console.log(`[BlockBee Webhook] Already processed: ${payment_id}`);
            return { statusCode: 200, body: '*ok*' };
        }

        // Check if payment is complete
        if (is_paid === 1 && status === 'done') {
            logPaymentEvent('PAYMENT_CONFIRMED', {
                payment_id,
                paid_amount,
                paid_coin,
                txid,
                userId,
                plan
            });

            // Update user subscription if we have user info
            if (userId && plan) {
                const updateSuccess = await updateUserSubscription(userId, plan, {
                    payment_id,
                    paid_amount,
                    paid_coin,
                    txid
                });

                if (updateSuccess) {
                    logPaymentEvent('SUBSCRIPTION_ACTIVATED', {
                        userId,
                        plan,
                        payment_id
                    });
                } else {
                    logPaymentEvent('SUBSCRIPTION_UPDATE_FAILED', {
                        userId,
                        plan,
                        payment_id
                    });
                }
            }

            // Mark as processed
            if (payment_id) {
                processedWebhooks.add(payment_id);

                // Clean up old entries (keep only last 1000)
                if (processedWebhooks.size > 1000) {
                    const oldestEntries = Array.from(processedWebhooks).slice(0, 500);
                    oldestEntries.forEach(id => processedWebhooks.delete(id));
                }
            }
        } else if (status === 'pending' || status === 'waiting') {
            logPaymentEvent('PAYMENT_PENDING', {
                payment_id,
                status,
                confirmations
            });
        } else if (status === 'expired' || status === 'failed') {
            logPaymentEvent('PAYMENT_FAILED', {
                payment_id,
                status,
                userId
            });
        }

        // Respond with *ok* to acknowledge receipt (BlockBee expects this)
        return { statusCode: 200, body: '*ok*' };

    } catch (error) {
        console.error('[BlockBee Webhook] Error processing webhook:', error);

        logPaymentEvent('WEBHOOK_ERROR', {
            error: error.message,
            ip: clientIp
        });

        // Still return 200 to prevent retries for parsing errors
        return { statusCode: 200, body: '*ok*' };
    }
}

export default vercelAdapter(handler);
