import { vercelAdapter } from '../utils/vercel-adapter.js';
import path from 'path';
import 'dotenv/config';

// NOWPayments Configuration
const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY;
const NOWPAYMENTS_API_URL = 'https://api.nowpayments.io/v1';

// Invoice IDs from environment (pre-created invoices for each plan)
const INVOICE_CONFIG = {
    premium: {
        invoiceId: process.env.NOWPAYMENTS_PREMIUM_INVOICE_ID || process.env.VITE_NOWPAYMENTS_INVOICE_ID,
        value: '10',
        description: 'Premium Subscription - Monthly'
    },
    pro: {
        invoiceId: process.env.NOWPAYMENTS_PRO_INVOICE_ID || process.env.VITE_NOWPAYMENTS_PRO_INVOICE_ID,
        value: '15',
        description: 'Pro Subscription - Monthly'
    }
};

// Rate limiting
const rateLimits = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 5;

function checkRateLimit(ip) {
    const now = Date.now();
    const record = rateLimits.get(ip);

    if (!record || now - record.windowStart > RATE_LIMIT_WINDOW) {
        rateLimits.set(ip, { windowStart: now, count: 1 });
        return true;
    }

    if (record.count >= RATE_LIMIT_MAX) {
        return false;
    }

    record.count++;
    return true;
}

function getClientIp(event) {
    const headers = event.headers || {};
    return headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        headers['x-real-ip'] ||
        headers['client-ip'] ||
        'unknown';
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

/**
 * Main handler for NOWPayments payment creation
 */
const handler = async function (event, context) {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return jsonResponse(200, { status: 'ok' });
    }

    // Only accept POST requests
    if (event.httpMethod !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed' });
    }

    // Rate limiting
    const clientIp = getClientIp(event);
    if (!checkRateLimit(clientIp)) {
        console.log(`[NOWPayments] Rate limit exceeded for IP: ${clientIp}`);
        return jsonResponse(429, { error: 'Too many requests. Please try again later.' });
    }

    try {
        // Parse request body
        const body = JSON.parse(event.body || '{}');
        const { plan, userId, email, username } = body;

        // Validate required fields
        if (!plan || !['premium', 'pro'].includes(plan)) {
            return jsonResponse(400, { error: 'Invalid plan. Must be "premium" or "pro".' });
        }

        if (!userId || typeof userId !== 'string') {
            return jsonResponse(400, { error: 'User ID is required.' });
        }

        if (!email || !email.includes('@')) {
            return jsonResponse(400, { error: 'Valid email is required.' });
        }

        // Get plan configuration
        const planConfig = INVOICE_CONFIG[plan];

        if (!planConfig.invoiceId) {
            console.error('[NOWPayments] Invoice ID not configured for plan:', plan);
            return jsonResponse(500, { error: 'Payment system not configured properly.' });
        }

        const baseUrl = process.env.URL || process.env.DEPLOY_PRIME_URL || 'https://oroya.xyz';

        // NOWPayments uses pre-created invoices, we redirect to their payment page
        // The invoice URL format: https://nowpayments.io/payment/?iid=INVOICE_ID
        const paymentUrl = `https://nowpayments.io/payment/?iid=${planConfig.invoiceId}&order_id=${userId}_${Date.now()}&order_description=${encodeURIComponent(planConfig.description)}&success_url=${encodeURIComponent(baseUrl + '/payment-success?plan=' + plan)}&cancel_url=${encodeURIComponent(baseUrl + '/subscription')}`;

        console.log(`[NOWPayments] Creating payment for user: ${userId}, plan: ${plan}, invoiceId: ${planConfig.invoiceId}`);

        // Store payment session info
        const sessionToken = `np_${Date.now()}_${Math.random().toString(36).substring(7)}`;

        return jsonResponse(200, {
            success: true,
            paymentUrl: paymentUrl,
            paymentId: planConfig.invoiceId,
            sessionToken,
            provider: 'nowpayments',
            plan: plan
        });

    } catch (error) {
        console.error('[NOWPayments] Error creating payment:', error);
        return jsonResponse(500, {
            error: 'An error occurred while processing your request.'
        });
    }
}

export default vercelAdapter(handler);
