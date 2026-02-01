import {
  isChatsConfigured,
  listChatMessages,
  type NocoChatMessage
} from '../nocodb';

type ChatMessage = {
  id: string;
  senderId: string;
  receiverId: string;
  senderUsername: string;
  receiverUsername: string;
  text: string;
  createdAt: string;
  isRead: boolean;
};

const CHAT_LIMIT = 200;
const chatCache = new Map<string, ChatMessage[]>();

const normalizeBool = (value: unknown) => {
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
};

const mapChatRecord = (record: NocoChatMessage): ChatMessage => {
  const createdAt = record.created_or || record.updated_or || new Date().toISOString();
  const text = String(record.message_text || '').trim();
  return {
    id: String(record.or || record.Id || `${Date.now()}`),
    senderId: String(record.sender_id || '').trim(),
    receiverId: String(record.receiver_id || '').trim(),
    senderUsername: String(record.sender_username || '').trim(),
    receiverUsername: String(record.receiver_username || '').trim(),
    text,
    createdAt,
    isRead: normalizeBool(record.is_read)
  };
};

export const loadChatMessages = async ({
  userId,
  force = false
}: {
  userId: string;
  force?: boolean;
}): Promise<ChatMessage[]> => {
  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    return [];
  }

  if (!force && chatCache.has(safeUserId)) {
    return chatCache.get(safeUserId) || [];
  }

  if (!isChatsConfigured()) {
    throw new Error('Chats configuration is missing.');
  }

  const list = await listChatMessages(safeUserId, undefined, CHAT_LIMIT, 0);
  const mapped = list.map(mapChatRecord);
  chatCache.set(safeUserId, mapped);
  return mapped;
};

export const updateChatCache = (userId: string, messages: ChatMessage[]) => {
  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    return;
  }
  chatCache.set(safeUserId, messages);
};

export { mapChatRecord };
export type { ChatMessage };
