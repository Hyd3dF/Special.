import { vercelAdapter } from '../utils/vercel-adapter.js';
import path from 'path';
import 'dotenv/config';

const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY;
const NOWPAYMENTS_API_URL = 'https://api.nowpayments.io/v1';
const NC_BASE_URL = process.env.NC_BASE_URL;
const NC_API_KEY = process.env.NC_API_KEY;
const NC_BASE_ID = process.env.NC_BASE_ID;
const NC_TABLE_ID = process.env.NC_TABLE_ID || process.env.VITE_NC_TABLE_ID;

// In-memory cache for pending invoices (simple approach)
// In production, use NocoDB table for persistence
const pendingInvoices = new Map();

function normalizeLowerValue(value) {
    return String(value || '').trim().toLowerCase();
}

function toBoolean(value) {
    if (typeof value === 'boolean') {
        return value;
    }
    if (typeof value === 'number') {
        return value > 0;
    }
    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        return normalized === 'true' || normalized === '1' || normalized === 'yes';
    }
    return false;
}

function toTimestamp(value) {
    if (!value) {
        return null;
    }
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value.getTime();
    }
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
}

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

async function findUserById(userId) {
    if (!NC_BASE_URL || !NC_API_KEY || !NC_TABLE_ID) {
        return null;
    }
    const trimmed = String(userId || '').trim();
    if (!trimmed) {
        return null;
    }
    const url = `${NC_BASE_URL}/api/v2/tables/${NC_TABLE_ID}/records`;
    const candidates = [
        ...buildWhereCandidates('or', trimmed),
        ...buildWhereCandidates('Id', trimmed)
    ];
    for (const where of candidates) {
        try {
            const response = await fetch(`${url}?where=${encodeURIComponent(where)}&limit=1`, {
                headers: {
                    'xc-token': NC_API_KEY
                }
            });
            const data = await response.json();
            const record = data?.list?.[0];
            if (record) {
                return record;
            }
        } catch (error) {
            console.warn('[Create Payment] Failed to fetch user record:', error);
        }
    }
    return null;
}

function getSubscriptionEndMs(record) {
    return toTimestamp(
        record.subscription_expires
        ?? record.subscriptionExpires
        ?? record.subscription_end_date
        ?? record.subscriptionEndDate
        ?? record.premium_end_date
        ?? record.premiumEndDate
        ?? record.premium_end
        ?? record.premiumEnd
    );
}

function getSubscriptionStartMs(record) {
    return toTimestamp(
        record.last_payment_date
        ?? record.lastPaymentDate
        ?? record.subscription_start_date
        ?? record.subscriptionStartDate
        ?? record.premium_start_date
        ?? record.premiumStartDate
        ?? record.premium_start
        ?? record.premiumStart
    );
}

function isPremiumActive(record) {
    if (!record || typeof record !== 'object') {
        return false;
    }
    const plan = normalizeLowerValue(
        record.subscription_plan
        ?? record.subscriptionPlan
        ?? record.plan
    );
    if (plan && plan !== 'premium') {
        return false;
    }
    const hasPremiumFlag = toBoolean(
        record.is_premium
        ?? record.isPremium
        ?? record.premium_active
        ?? record.premiumActive
        ?? record.premium
    );
    if (!plan && !hasPremiumFlag) {
        return false;
    }
    const status = normalizeLowerValue(
        record.subscription_status
        ?? record.subscriptionStatus
        ?? record.status
    );
    if (status && status !== 'active') {
        return false;
    }
    const expiresAt = getSubscriptionEndMs(record);
    if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
        if (expiresAt <= Date.now()) {
            return false;
        }
    }
    return true;
}

function resolveSubscriptionCycle(record) {
    const startAt = getSubscriptionStartMs(record);
    const endAt = getSubscriptionEndMs(record);
    if (typeof startAt === 'number' && Number.isFinite(startAt) && typeof endAt === 'number' && Number.isFinite(endAt)) {
        const diffDays = Math.round((endAt - startAt) / (1000 * 60 * 60 * 24));
        if (diffDays >= 300) {
            return 'yearly';
        }
        if (diffDays >= 25) {
            return 'monthly';
        }
    }
    return null;
}

function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS'
        },
        body: JSON.stringify(body)
    };
}

// Generate unique order ID for idempotency
function generateOrderId(userId, plan) {
    const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
    return `${userId}_${plan}_${date}`;
}

// Check if invoice is still valid (not expired)
function isInvoiceValid(invoice) {
    if (!invoice) return false;
    const createdAt = new Date(invoice.createdAt);
    const now = new Date();
    const hoursSinceCreation = (now - createdAt) / (1000 * 60 * 60);
    // NOWPayments invoices typically expire after 1 hour
    return hoursSinceCreation < 1 && invoice.status === 'pending';
}

const handler = async function (event, context) {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return jsonResponse(200, { status: 'ok' });
    }

    if (event.httpMethod !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed' });
    }

    try {
        if (!NOWPAYMENTS_API_KEY) {
            console.error('NOWPayments API key is missing');
            return jsonResponse(500, { error: 'Payment configuration error' });
        }

        const body = JSON.parse(event.body || '{}');
        const { userId, email, plan = 'premium', billingCycle = 'monthly' } = body;

        if (!userId) {
            return jsonResponse(400, { error: 'User ID is required' });
        }

        const requestedCycle = billingCycle === 'yearly' ? 'yearly' : 'monthly';
        const userRecord = await findUserById(userId);
        if (userRecord && isPremiumActive(userRecord)) {
            const currentCycle = resolveSubscriptionCycle(userRecord);
            const expiresAt = getSubscriptionEndMs(userRecord);
            const expiresLabel = typeof expiresAt === 'number' ? new Date(expiresAt).toISOString() : '';

            const isSameOrLower =
                currentCycle === 'yearly'
                || (currentCycle === 'monthly' && requestedCycle === 'monthly')
                || !currentCycle;

            if (isSameOrLower) {
                const message = currentCycle === 'monthly'
                    ? `Active monthly subscription${expiresLabel ? ` until ${expiresLabel}` : ''}. Upgrade to yearly or wait for it to expire.`
                    : `Subscription already active${expiresLabel ? ` until ${expiresLabel}` : ''}. You can renew after it expires.`;
                return jsonResponse(409, {
                    error: message,
                    code: 'subscription_active',
                    currentCycle: currentCycle || 'unknown',
                    expiresAt: expiresLabel || null
                });
            }
        }

        // Generate idempotent order ID (includes billing cycle)
        const orderId = generateOrderId(userId, plan + '_' + billingCycle);

        // Check for existing pending invoice
        const existingInvoice = pendingInvoices.get(orderId);
        if (isInvoiceValid(existingInvoice)) {
            console.log(`Returning existing invoice for order: ${orderId}`);
            return jsonResponse(200, {
                success: true,
                invoiceId: existingInvoice.invoiceId,
                paymentUrl: existingInvoice.paymentUrl,
                orderId: orderId,
                cached: true
            });
        }

        // Determine price based on plan and billing cycle
        // Monthly: $9.99, Yearly: $70 (30% discount off $100)
        const priceAmount = billingCycle === 'yearly' ? 70 : 9.99;

        // Create new invoice via NOWPayments API
        const response = await fetch(`${NOWPAYMENTS_API_URL}/invoice`, {
            method: 'POST',
            headers: {
                'x-api-key': NOWPAYMENTS_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                price_amount: priceAmount,
                price_currency: 'usd',
                order_id: orderId,
                order_description: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Subscription - ${billingCycle === 'yearly' ? '1 Year' : '1 Month'}`,
                ipn_callback_url: (process.env.URL || 'https://yoursite.netlify.app') + '/api/nowpayments-webhook',
                success_url: (process.env.URL || '') + '/payment-success?order=' + orderId,
                cancel_url: (process.env.URL || '') + '/subscription'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('NOWPayments API Error:', data);
            throw new Error(data.message || 'Failed to create invoice');
        }

        // Store invoice in cache for idempotency
        const invoiceData = {
            invoiceId: data.id,
            paymentUrl: data.invoice_url,
            orderId: orderId,
            userId: userId,
            plan: plan,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        pendingInvoices.set(orderId, invoiceData);

        console.log(`Created new invoice: ${data.id} for order: ${orderId}`);

        return jsonResponse(200, {
            success: true,
            invoiceId: data.id,
            paymentUrl: data.invoice_url,
            orderId: orderId,
            cached: false
        });

    } catch (error) {
        console.error('Create Payment Error:', error);
        return jsonResponse(500, { error: 'Failed to create payment session' });
    }
};

export default vercelAdapter(handler);
