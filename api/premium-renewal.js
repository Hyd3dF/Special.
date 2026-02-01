import { vercelAdapter } from '../utils/vercel-adapter.js';
import path from 'path';
import 'dotenv/config';

const NC_BASE_URL = process.env.NC_BASE_URL || process.env.VITE_NC_BASE_URL;
const NC_API_KEY = process.env.NC_API_KEY || process.env.VITE_NC_API_KEY;
const NC_TABLE_ID = process.env.NC_TABLE_ID || process.env.VITE_NC_TABLE_ID;
const NC_TABLE_NAME = process.env.NC_TABLE_NAME || process.env.VITE_NC_TABLE_NAME;
const NC_VERIFIED_USERS_TABLE_ID = process.env.NC_VERIFIED_USERS_TABLE_ID || process.env.VITE_NC_VERIFIED_USERS_TABLE_ID;
const NC_VERIFIED_USERS_TABLE_NAME = process.env.NC_VERIFIED_USERS_TABLE_NAME || process.env.VITE_NC_VERIFIED_USERS_TABLE_NAME || 'verified_users';

const USERS_TABLE_REF = NC_TABLE_ID || NC_TABLE_NAME;
const VERIFIED_USERS_TABLE_REF = NC_VERIFIED_USERS_TABLE_ID || NC_VERIFIED_USERS_TABLE_NAME;

const jsonResponse = (statusCode, payload) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  },
  body: JSON.stringify(payload)
});

const extractList = (data) => {
  if (!data || typeof data !== 'object') {
    return [];
  }
  const list = data.list || data.records || data.data;
  return Array.isArray(list) ? list : [];
};

const parseTimestamp = (value) => {
  if (!value) return null;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
};

const ncFetch = async (tableRef, queryParams = {}) => {
  const params = new URLSearchParams(queryParams);
  const url = `${NC_BASE_URL}/api/v2/tables/${tableRef}/records?${params.toString()}`;
  const response = await fetch(url, {
    headers: {
      'xc-token': NC_API_KEY,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) {
    throw new Error('Failed to fetch records');
  }
  return response.json();
};

const patchRecord = async (tableRef, payload) => {
  const url = `${NC_BASE_URL}/api/v2/tables/${tableRef}/records`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      'xc-token': NC_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    throw new Error('Failed to update record');
  }
  return response.json();
};

const listActiveUsers = async () => {
  const all = [];
  let offset = 0;
  const limit = 1000;
  while (true) {
    const data = await ncFetch(USERS_TABLE_REF, {
      where: '(subscription_status,eq,active)',
      limit: String(limit),
      offset: String(offset)
    });
    const batch = extractList(data);
    all.push(...batch);
    if (batch.length < limit) break;
    offset += limit;
  }
  return all;
};

const findVerifiedUserRecord = async (userId) => {
  if (!VERIFIED_USERS_TABLE_REF || !userId) {
    return null;
  }
  const data = await ncFetch(VERIFIED_USERS_TABLE_REF, {
    where: `(userId,eq,"${String(userId).replace(/"/g, '\\"')}")`,
    limit: '1'
  });
  const list = extractList(data);
  return list[0] || null;
};

const deactivateVerifiedUser = async (userId) => {
  if (!VERIFIED_USERS_TABLE_REF || !userId) {
    return false;
  }
  const record = await findVerifiedUserRecord(userId);
  if (!record) {
    return false;
  }
  const recordId = record.Id || record.id || record.or;
  if (!recordId) {
    return false;
  }
  await patchRecord(VERIFIED_USERS_TABLE_REF, {
    Id: recordId,
    isApproved: false,
    subscription_status: 'expired'
  });
  return true;
};

const handler = async () => {
  if (!NC_BASE_URL || !NC_API_KEY || !USERS_TABLE_REF) {
    return jsonResponse(200, { ok: false, error: 'Missing NocoDB config.' });
  }

  try {
    const now = Date.now();
    const activeUsers = await listActiveUsers();
    const expiredUsers = activeUsers.filter((user) => {
      const expiresAt = parseTimestamp(
        user.subscription_expires
        ?? user.subscriptionExpires
        ?? user.subscription_end_date
        ?? user.subscriptionEndDate
        ?? user.premium_end_date
        ?? user.premiumEndDate
        ?? user.premium_end
        ?? user.premiumEnd
      );
      return typeof expiresAt === 'number' && Number.isFinite(expiresAt) && expiresAt <= now;
    });

    let updated = 0;
    for (const user of expiredUsers) {
      const recordId = user.Id || user.id || user.or;
      if (!recordId) continue;
      await patchRecord(USERS_TABLE_REF, {
        Id: recordId,
        subscription_status: 'expired',
        is_premium: false,
        premium_active: false,
        premium: false,
        has_red_tick: false
      });
      const userId = String(user.or || user.Id || '');
      if (userId) {
        await deactivateVerifiedUser(userId);
      }
      updated += 1;
    }

    return jsonResponse(200, {
      ok: true,
      checked: activeUsers.length,
      expired: expiredUsers.length,
      updated
    });
  } catch (error) {
    console.error('[Premium Renewal] Error:', error);
    return jsonResponse(500, { ok: false, error: 'Failed to process expirations.' });
  }
};

export default vercelAdapter(handler);
