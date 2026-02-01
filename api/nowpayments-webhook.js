import { vercelAdapter } from '../utils/vercel-adapter.js';
import crypto from 'crypto';
import path from 'path';
import 'dotenv/config';

const NOWPAYMENTS_IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET;
const NC_BASE_URL = process.env.NC_BASE_URL;
const NC_API_KEY = process.env.NC_API_KEY;
const NC_BASE_ID = process.env.NC_BASE_ID;
const NC_TABLE_ID = process.env.VITE_NC_TABLE_ID; // users table

function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify(body)
    };
}

// Verify IPN signature from NOWPayments
function verifySignature(payload, signature) {
    if (!NOWPAYMENTS_IPN_SECRET || NOWPAYMENTS_IPN_SECRET === 'your_ipn_secret_here') {
        console.warn('IPN Secret not configured - skipping signature verification');
        return true; // Skip verification if not configured
    }

    const hmac = crypto.createHmac('sha512', NOWPAYMENTS_IPN_SECRET);
    const sortedPayload = JSON.stringify(sortObject(payload));
    hmac.update(sortedPayload);
    const calculatedSignature = hmac.digest('hex');

    return calculatedSignature === signature;
}

// Sort object keys for signature verification
function sortObject(obj) {
    return Object.keys(obj).sort().reduce((result, key) => {
        result[key] = obj[key] && typeof obj[key] === 'object' ? sortObject(obj[key]) : obj[key];
        return result;
    }, {});
}

// Update user subscription in NocoDB
async function activateSubscription(userId, plan, invoiceId, billingCycle = 'monthly') {
    if (!NC_BASE_URL || !NC_API_KEY || !NC_TABLE_ID) {
        console.error('NocoDB configuration missing');
        return false;
    }

    try {
        // Calculate subscription end date (monthly = 30 days, yearly = 365 days)
        const endDate = new Date();
        const durationDays = billingCycle === 'yearly' ? 365 : 30;
        endDate.setDate(endDate.getDate() + durationDays);

        const updateUrl = `${NC_BASE_URL}/api/v2/tables/${NC_TABLE_ID}/records`;

        // First, find the user by ID
        const searchUrl = `${NC_BASE_URL}/api/v2/tables/${NC_TABLE_ID}/records?where=(Id,eq,${userId})`;
        const searchResponse = await fetch(searchUrl, {
            headers: {
                'xc-token': NC_API_KEY
            }
        });

        const searchData = await searchResponse.json();
        if (!searchData.list || searchData.list.length === 0) {
            console.error('User not found:', userId);
            return false;
        }

        const user = searchData.list[0];

        // Update user's subscription
        const patchUrl = `${NC_BASE_URL}/api/v2/tables/${NC_TABLE_ID}/records`;
        const patchResponse = await fetch(patchUrl, {
            method: 'PATCH',
            headers: {
                'xc-token': NC_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                Id: user.Id,
                subscription_plan: plan,
                subscription_status: 'active',
                subscription_end_date: endDate.toISOString(),
                subscription_expires: endDate.toISOString(),
                last_payment_invoice: invoiceId,
                last_payment_date: new Date().toISOString()
            })
        });

        if (!patchResponse.ok) {
            const errorData = await patchResponse.json();
            console.error('Failed to update user subscription:', errorData);
            return false;
        }

        console.log(`Subscription activated for user ${userId}: ${plan}`);
        return true;
    } catch (error) {
        console.error('Error activating subscription:', error);
        return false;
    }
}

const handler = async function (event, context) {
    // Only accept POST
    if (event.httpMethod !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed' });
    }

    try {
        const payload = JSON.parse(event.body || '{}');
        const signature = event.headers['x-nowpayments-sig'];

        console.log('Webhook received:', {
            payment_id: payload.payment_id,
            payment_status: payload.payment_status,
            order_id: payload.order_id,
            invoice_id: payload.invoice_id
        });

        // Verify signature (optional but recommended)
        if (signature && !verifySignature(payload, signature)) {
            console.error('Invalid webhook signature');
            return jsonResponse(400, { error: 'Invalid signature' });
        }

        const {
            payment_id,
            payment_status,
            order_id,
            invoice_id,
            price_amount,
            actually_paid,
            pay_currency
        } = payload;

        // Only process confirmed/finished payments
        if (payment_status === 'confirmed' || payment_status === 'finished') {
            console.log(`Payment confirmed: ${payment_id}, Order: ${order_id}`);

            // Extract userId and plan from order_id (format: userId_plan_date)
            if (order_id) {
                const parts = order_id.split('_');
                if (parts.length >= 2) {
                    const userId = parts[0];
                    const plan = parts[1];
                    const billingCycle = parts[2] === 'yearly' ? 'yearly' : 'monthly';

                    // Activate subscription
                    const activated = await activateSubscription(userId, plan, invoice_id, billingCycle);

                    if (activated) {
                        console.log(`Subscription activated successfully for ${userId}`);
                        return jsonResponse(200, {
                            status: 'success',
                            message: 'Subscription activated'
                        });
                    }
                }
            }
        } else if (payment_status === 'waiting' || payment_status === 'confirming') {
            // Payment in progress - just acknowledge
            console.log(`Payment in progress: ${payment_id}, Status: ${payment_status}`);
            return jsonResponse(200, { status: 'acknowledged' });
        } else if (payment_status === 'failed' || payment_status === 'expired' || payment_status === 'refunded') {
            // Payment failed/expired/refunded
            console.log(`Payment failed/expired: ${payment_id}, Status: ${payment_status}`);
            return jsonResponse(200, { status: 'noted', payment_status });
        }

        return jsonResponse(200, { status: 'received' });

    } catch (error) {
        console.error('Webhook Error:', error);
        return jsonResponse(500, { error: 'Webhook processing failed' });
    }
};

export default vercelAdapter(handler);
