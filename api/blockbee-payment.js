import { vercelAdapter } from '../utils/vercel-adapter.js';
import { createHash, randomBytes } from 'crypto';
import path from 'path';
import 'dotenv/config';

// BlockBee API Configuration (server-side only - never expose to client)
const BLOCKBEE_API_KEY = process.env.BLOCKBEE_API_KEY;
const BLOCKBEE_API_URL = 'https://api.blockbee.io/checkout/request/';

// Payment configuration
const PAYMENT_CONFIG = {
    premium: {
        value: process.env.BLOCKBEE_PREMIUM_VALUE || '10',
        description: 'Premium Subscription - Monthly'
    },
    pro: {
        value: process.env.BLOCKBEE_PRO_VALUE || '15',
        description: 'Pro Subscription - Monthly'
    }
};

const BLOCKBEE_CURRENCY = process.env.BLOCKBEE_CURRENCY || 'usd';

// In-memory store for recent payment sessions (will be replaced with DB in production)
const paymentSessions = new Map();

// Security: Rate limiting per IP
const rateLimits = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 5; // Max 5 requests per minute

/**
 * Generate a secure payment session token
 */
function generateSecureToken() {
    return randomBytes(32).toString('hex');
}

/**
 * Generate HMAC signature for request verification
 */
function generateHmacSignature(data, secret) {
    return createHash('sha256')
        .update(data + secret)
        .digest('hex');
}

/**
 * Check rate limit for IP
 */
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

/**
 * Get client IP from request
 */
function getClientIp(event) {
    const headers = event.headers || {};
    return headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        headers['x-real-ip'] ||
        headers['client-ip'] ||
        'unknown';
}

/**
 * JSON response helper
 */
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
 * Main handler for BlockBee payment creation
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

    // Check if API key is configured
    if (!BLOCKBEE_API_KEY) {
        console.error('[BlockBee] API key not configured');
        return jsonResponse(500, { error: 'Payment system not configured' });
    }

    // Rate limiting
    const clientIp = getClientIp(event);
    if (!checkRateLimit(clientIp)) {
        console.log(`[BlockBee] Rate limit exceeded for IP: ${clientIp}`);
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
        const planConfig = PAYMENT_CONFIG[plan];

        // Generate secure session token
        const sessionToken = generateSecureToken();
        const paymentTimestamp = Date.now();

        // Build redirect URL with session token for verification
        const baseUrl = process.env.URL || process.env.DEPLOY_PRIME_URL || 'http://localhost:8888';
        const redirectUrl = `${baseUrl}/payment-success?session=${sessionToken}&plan=${plan}`;
        const notifyUrl = `${baseUrl}/api/blockbee-webhook?session=${sessionToken}&plan=${plan}&user_id=${userId}`; // Updated to /api/

        // Create BlockBee checkout request
        const params = new URLSearchParams({
            apikey: BLOCKBEE_API_KEY,
            redirect_url: redirectUrl,
            notify_url: notifyUrl,
            value: planConfig.value,
            currency: BLOCKBEE_CURRENCY,
            item_description: planConfig.description,
            post: '1'
        });

        console.log(`[BlockBee] Creating payment for user: ${userId}, plan: ${plan}, value: ${planConfig.value} ${BLOCKBEE_CURRENCY}`);

        const response = await fetch(`${BLOCKBEE_API_URL}?${params.toString()}`);
        const result = await response.json();

        if (result.status !== 'success') {
            console.error('[BlockBee] API error:', result);
            return jsonResponse(500, { error: 'Failed to create payment. Please try again.' });
        }

        // Store payment session for verification
        const sessionData = {
            paymentId: result.payment_id,
            successToken: result.success_token,
            plan,
            userId,
            email,
            username: username || '',
            value: planConfig.value,
            currency: BLOCKBEE_CURRENCY,
            createdAt: paymentTimestamp,
            expiresAt: paymentTimestamp + (60 * 60 * 1000), // 1 hour expiry
            status: 'pending',
            ip: clientIp
        };

        paymentSessions.set(sessionToken, sessionData);

        // Log for audit trail
        console.log(`[BlockBee] Payment session created:`, {
            sessionToken: sessionToken.substring(0, 8) + '...',
            paymentId: result.payment_id,
            plan,
            userId,
            ip: clientIp
        });

        // Generate verification signature (for client to verify response)
        const signature = generateHmacSignature(
            `${sessionToken}:${result.payment_id}:${paymentTimestamp}`,
            BLOCKBEE_API_KEY.substring(0, 16) // Use partial key for signature
        );

        return jsonResponse(200, {
            success: true,
            paymentUrl: result.payment_url,
            paymentId: result.payment_id,
            sessionToken,
            expiresAt: sessionData.expiresAt,
            signature
        });

    } catch (error) {
        console.error('[BlockBee] Error creating payment:', error);
        return jsonResponse(500, {
            error: 'An error occurred while processing your request.'
        });
    }
}

export default vercelAdapter(handler);
