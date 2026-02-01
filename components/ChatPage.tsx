import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Search, Send } from 'lucide-react';
import type { Locale, Translate } from '../i18n';
import type { ProfileResult } from '../types';
import AvatarBadge from './AvatarBadge';
import { createChatMessage, isChatsConfigured } from '../nocodb';
import { loadChatMessages, updateChatCache, mapChatRecord, type ChatMessage } from '../loaders/chatLoader';
import { formatTimestamp, parseTimestamp } from '../utils/date';
import { searchProfileResults } from '../utils/profileSearchService';
import { FIELD_LIMITS, sanitizeCommentText } from '../utils/security';

type ChatPageProps = {
  locale: Locale;
  t: Translate;
  currentUserId: string;
  currentUsername: string;
  pendingProfile: ProfileResult | null;
  onClearPendingProfile: () => void;
  onOpenGlobalSearch: () => void;
};

type ChatThread = {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  handle: string;
  lastMessage: string;
  lastMessageAt: string;
  lastMessageAtMs: number;
  unreadCount: number;
};

const DEBOUNCE_MS = 300;

const getInitials = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'NA';
  }

  const compact = trimmed.replace(/\s+/g, '');
  const chars = Array.from(compact);
  const first = chars[0] ?? 'N';
  const last = chars[chars.length - 1] ?? first;
  return `${first}${last}`.toUpperCase();
};

const ChatPage: React.FC<ChatPageProps> = ({
  locale,
  t,
  currentUserId,
  currentUsername,
  pendingProfile,
  onClearPendingProfile,
  onOpenGlobalSearch
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeProfile, setActiveProfile] = useState<ProfileResult | null>(null);
  const [messageDraft, setMessageDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProfileResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const searchRequestId = useRef(0);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const normalizedCurrentUsername = currentUsername.trim().toLowerCase();

  const isSelfProfile = useCallback((profile: ProfileResult) => {
    const profileUserId = profile.userId ? profile.userId.trim() : '';
    if (profileUserId && currentUserId && profileUserId === currentUserId) {
      return true;
    }
    const profileUsername = profile.username ? profile.username.trim().toLowerCase() : '';
    if (profileUsername && normalizedCurrentUsername && profileUsername === normalizedCurrentUsername) {
      return true;
    }
    return false;
  }, [currentUserId, normalizedCurrentUsername]);

  const loadMessages = useCallback(async (force = false) => {
    if (!currentUserId) {
      setError(t('errorMissingUserIdChat'));
      return;
    }
    if (!isChatsConfigured()) {
      setError(t('errorMissingChatsConfig'));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const list = await loadChatMessages({ userId: currentUserId, force });
      setMessages(list);
      updateChatCache(currentUserId, list);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : t('errorLoadChats'));
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId, t]);

  useEffect(() => {
    if (currentUserId) {
      loadMessages();
    }
  }, [currentUserId, loadMessages]);

  useEffect(() => {
    if (!pendingProfile) {
      return;
    }
    setActiveProfile(pendingProfile);
    setIsSearchMode(false);
    setSearchQuery('');
    setDebouncedQuery('');
    setSearchResults([]);
    onClearPendingProfile();
  }, [pendingProfile, onClearPendingProfile]);

  useEffect(() => {
    setMessageDraft('');
    setSendError(null);
  }, [activeProfile?.userId]);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedQuery(searchQuery), DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [searchQuery]);

  useEffect(() => {
    const activeQuery = debouncedQuery.trim();
    if (!activeQuery) {
      setSearchResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const requestId = ++searchRequestId.current;
    setIsSearching(true);
    setSearchError(null);

    searchProfileResults(activeQuery, 25, 0)
      .then((results) => {
        if (searchRequestId.current !== requestId) {
          return;
        }
        setSearchResults(results);
        setIsSearching(false);
      })
      .catch(() => {
        if (searchRequestId.current !== requestId) {
          return;
        }
        setSearchError(t('searchErrorProfiles'));
        setIsSearching(false);
      });
  }, [debouncedQuery, t]);

  const threads = useMemo(() => {
    const map = new Map<string, ChatThread>();
    messages.forEach((message) => {
      const isSender = message.senderId === currentUserId;
      const otherId = isSender ? message.receiverId : message.senderId;
      if (!otherId) {
        return;
      }
      const otherUsername = isSender ? message.receiverUsername : message.senderUsername;
      const displayName = otherUsername || t('userAnonymous');
      const handle = otherUsername ? `@${otherUsername}` : `@${t('userAnonymousHandle')}`;
      const createdAtMs = parseTimestamp(message.createdAt)?.getTime() ?? 0;
      const lastMessageAt = formatTimestamp(message.createdAt, locale, t);
      const unreadIncrement = !message.isRead && message.receiverId === currentUserId ? 1 : 0;
      const existing = map.get(otherId);
      if (!existing) {
        map.set(otherId, {
          id: otherId,
          userId: otherId,
          username: otherUsername,
          displayName,
          handle,
          lastMessage: message.text,
          lastMessageAt,
          lastMessageAtMs: createdAtMs,
          unreadCount: unreadIncrement
        });
        return;
      }
      const isNewer = createdAtMs >= existing.lastMessageAtMs;
      map.set(otherId, {
        ...existing,
        lastMessage: isNewer ? message.text : existing.lastMessage,
        lastMessageAt: isNewer ? lastMessageAt : existing.lastMessageAt,
        lastMessageAtMs: Math.max(existing.lastMessageAtMs, createdAtMs),
        unreadCount: existing.unreadCount + unreadIncrement
      });
    });
    return Array.from(map.values()).sort((a, b) => b.lastMessageAtMs - a.lastMessageAtMs);
  }, [messages, currentUserId, locale, t]);

  const activeMessages = useMemo(() => {
    if (!activeProfile || !activeProfile.userId) {
      return [];
    }
    const targetId = activeProfile.userId.trim();
    return messages
      .filter((message) => (
        (message.senderId === currentUserId && message.receiverId === targetId)
        || (message.receiverId === currentUserId && message.senderId === targetId)
      ))
      .sort((a, b) => {
        const timeA = parseTimestamp(a.createdAt)?.getTime() ?? 0;
        const timeB = parseTimestamp(b.createdAt)?.getTime() ?? 0;
        return timeA - timeB;
      });
  }, [messages, activeProfile, currentUserId]);

  useEffect(() => {
    if (!activeProfile) {
      return;
    }
    if (!messageEndRef.current) {
      return;
    }
    messageEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeMessages.length, activeProfile]);

  const handleSelectThread = (thread: ChatThread) => {
    setActiveProfile({
      id: thread.userId,
      userId: thread.userId,
      username: thread.username,
      fullName: thread.displayName,
      email: '',
      createdAt: undefined
    });
    setIsSearchMode(false);
  };

  const handleStartChat = (profile: ProfileResult) => {
    setActiveProfile(profile);
    setIsSearchMode(false);
    setSearchQuery('');
    setDebouncedQuery('');
    setSearchResults([]);
  };

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeProfile || !activeProfile.userId) {
      return;
    }
    if (!currentUserId) {
      setSendError(t('errorMissingUserIdChat'));
      return;
    }
    if (!isChatsConfigured()) {
      setSendError(t('errorMissingChatsConfig'));
      return;
    }

    const cleaned = sanitizeCommentText(messageDraft);
    if (!cleaned) {
      return;
    }

    setIsSending(true);
    setSendError(null);

    try {
      const receiverUsername = activeProfile.username
        || activeProfile.fullName
        || activeProfile.email
        || t('userAnonymous');
      const record = await createChatMessage({
        senderId: currentUserId,
        senderUsername: currentUsername,
        receiverId: activeProfile.userId,
        receiverUsername,
        messageText: cleaned
      });
      const mapped = mapChatRecord(record);
      setMessages((prev) => {
        if (prev.some((item) => item.id === mapped.id)) {
          return prev;
        }
        const next = [mapped, ...prev];
        updateChatCache(currentUserId, next);
        return next;
      });
      setMessageDraft('');
    } catch (sendErr) {
      setSendError(sendErr instanceof Error ? sendErr.message : t('errorSendChat'));
    } finally {
      setIsSending(false);
    }
  };

  const activeDisplayName = activeProfile
    ? activeProfile.fullName || activeProfile.username || activeProfile.email || t('userAnonymous')
    : '';
  const activeHandle = activeProfile?.username ? `@${activeProfile.username}` : '';
  const activeThreadId = activeProfile?.userId ? activeProfile.userId.trim() : '';
  const canSend = Boolean(activeProfile?.userId) && Boolean(messageDraft.trim()) && !isSending;
  const formatMessageTime = (value: string) => {
    const date = parseTimestamp(value);
    if (!date) {
      return '';
    }
    return date.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="animate-slide-up flex flex-col h-screen overflow-hidden">
      {/* Page Title - Integrated and minimal */}
      <div className="flex-none flex items-center justify-between px-4 py-3 border-b border-[var(--border-strong)] bg-[var(--bg-base)]">
        <div>
          <h1 className="text-xl font-black uppercase tracking-tight text-[var(--text-primary)] leading-none">{t('chatsTitle')}</h1>
        </div>
        <button onClick={onOpenGlobalSearch} className="p-2 hover:bg-[var(--bg-hover)] rounded-full transition-colors text-[var(--text-secondary)]" title={t('navSearch')}>
          <Search size={20} />
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-bold">
          {error}
        </div>
      )}

      {/* Main Chat Interface - Full height */}
      <div className="flex-1 flex min-h-0 bg-[var(--bg-base)]">
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">

          {/* LEFT PANE: Thread List */}
          <div className={`flex flex-col min-h-0 border-r border-[var(--border-strong)] bg-[var(--bg-base)] transition-all duration-200 ${activeProfile ? 'hidden md:flex md:w-[320px] lg:w-[360px]' : 'flex w-full md:flex md:w-[320px] lg:w-[360px]'}`}>
            {/* Sidebar Header */}
            <div className="p-3 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-base)]">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSearchMode(!isSearchMode)}
                  className="p-2 hover:bg-[var(--bg-hover)] rounded-full transition-colors"
                  title={t('chatsSearchToggle')}
                >
                  <Search size={18} className="text-[var(--text-secondary)]" />
                </button>
                <span className="font-bold text-sm uppercase tracking-wider text-[var(--text-secondary)]">
                  {isSearchMode ? t('chatsSearchToggle') : 'Messages'}
                </span>
              </div>
              <button
                onClick={loadMessages}
                className="p-2 hover:bg-[var(--bg-hover)] rounded-full transition-colors text-[var(--text-secondary)]"
                disabled={isLoading}
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              </button>
            </div>

            {/* Search Input (Conditional) */}
            {isSearchMode && (
              <div className="p-3 border-b border-[var(--border-color)] bg-[var(--bg-hover)]">
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-[var(--bg-base)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-sm outline-none focus:border-[var(--accent-primary)] placeholder:text-[var(--text-tertiary)]"
                />
              </div>
            )}

            {/* List Content */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
              {isSearchMode ? (
                <div className="divide-y divide-[var(--border-color)]">
                  {/* Search Results */}
                  {isSearching && <div className="p-4 text-center text-sm text-[var(--text-secondary)]">Searching...</div>}
                  {!isSearching && searchResults.map(profile => (
                    <button
                      key={profile.id}
                      onClick={() => handleStartChat(profile)}
                      className="w-full px-4 py-3 hover:bg-[var(--bg-hover)] flex items-center gap-3 text-left transition-colors overflow-hidden"
                    >
                      <AvatarBadge letters={getInitials(profile.fullName || profile.username || '?')} size="sm" />
                      <div className="min-w-0 max-w-full">
                        <div className="font-bold text-sm text-[var(--text-primary)] truncate flex items-center gap-1">
                          {profile.fullName || profile.username}
                          <span className="verified-badge-inline" title="Verified">
                            <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] truncate">@{profile.username}</div>
                      </div>
                    </button>
                  ))}
                  {!isSearching && debouncedQuery && searchResults.length === 0 && (
                    <div className="p-4 text-center text-sm text-[var(--text-secondary)]">{t('searchEmptyProfiles')}</div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-color)]">
                  {/* Recent Threads */}
                  {threads.map(thread => {
                    const isActive = activeThreadId === thread.userId;
                    return (
                      <button
                        key={thread.id}
                        onClick={() => handleSelectThread(thread)}
                        className={`w-full px-4 py-3 flex gap-3 text-left transition-colors ${isActive ? 'bg-[var(--bg-hover)] border-l-4 border-l-[var(--accent-primary)] pl-[calc(1rem-4px)]' : 'hover:bg-[var(--bg-hover)] border-l-4 border-l-transparent'}`}
                      >
                        <div className="relative">
                          <AvatarBadge letters={getInitials(thread.displayName)} size="md" />
                          {thread.unreadCount > 0 && <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />}
                        </div>
                        <div className="flex-1 min-w-0 max-w-full overflow-hidden">
                          <div className="flex justify-between items-baseline gap-2 mb-0.5 min-w-0">
                            <div className={`flex items-center gap-1 min-w-0 ${thread.unreadCount > 0 ? 'font-black' : 'font-bold'} text-[var(--text-primary)]`}>
                              <span className="text-sm truncate">{thread.displayName}</span>
                              <span className="verified-badge-inline" title="Verified">
                                <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                            </div>
                            <span className="text-[10px] text-[var(--text-tertiary)] font-medium whitespace-nowrap">
                              {thread.lastMessageAt}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${thread.unreadCount > 0 ? 'text-[var(--text-primary)] font-bold' : 'text-[var(--text-secondary)]'}`}>
                            {thread.lastMessage || 'Start a conversation'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                  {threads.length === 0 && !isLoading && (
                    <div className="p-8 text-center">
                      <p className="text-sm text-[var(--text-secondary)] font-medium mb-3">{t('chatsEmpty')}</p>
                      <button onClick={onOpenGlobalSearch} className="text-xs font-bold text-[var(--accent-primary)] hover:underline">Find people</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANE: Conversation */}
          <div className={`flex-1 min-h-0 flex flex-col bg-[var(--bg-base)] relative transition-all duration-200 ${!activeProfile ? 'hidden md:flex' : 'flex'}`}>
            {activeProfile ? (
              <>
                {/* Chat Header */}
                <div className="sticky top-0 z-20 h-16 border-b border-[var(--border-strong)] flex items-center justify-between px-4 md:px-6 bg-[var(--bg-base)] shadow-sm">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setActiveProfile(null)} className="md:hidden p-2 -ml-2 text-[var(--text-secondary)]">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                    </button>
                    <AvatarBadge letters={getInitials(activeDisplayName)} size="sm" />
                    <div>
                      <h2 className="font-black text-sm md:text-base text-[var(--text-primary)] leading-none flex items-center gap-1">
                        {activeDisplayName}
                        <span className="verified-badge-inline" title="Verified">
                          <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      </h2>
                      {activeHandle && <span className="text-xs text-[var(--text-secondary)]">{activeHandle}</span>}
                    </div>
                  </div>
                  {/* Action buttons could go here */}
                </div>

                {/* Messages Area */}
                <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 pt-3 md:px-6 md:pb-6 space-y-4 bg-[var(--bg-hover)]/40">
                  <div className="flex justify-center my-4"><span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest border-b border-[var(--border-color)] px-4 pb-1">Today</span></div>

                  {activeMessages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-48 opacity-50">
                      <div className="w-16 h-16 bg-[var(--bg-hover)] rounded-full flex items-center justify-center mb-3 text-[var(--text-tertiary)]">
                        <Send size={24} />
                      </div>
                      <p className="text-sm font-medium text-[var(--text-secondary)]">No messages yet. Say hello!</p>
                    </div>
                  )}

                  {activeMessages.map((message) => {
                    const isMine = message.senderId === currentUserId;
                    return (
                      <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} group animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                        <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm border ${isMine
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent rounded-tr-sm'
                          : 'bg-white text-[var(--text-primary)] border-[var(--border-strong)] rounded-tl-sm'
                          }`}>
                          <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">{message.text}</p>
                          <div className={`text-[9px] mt-1 font-bold tracking-wide flex items-center gap-1 ${isMine ? 'text-white/60 justify-end' : 'text-[var(--text-tertiary)]'}`}>
                            {formatMessageTime(message.createdAt)}
                            {isMine && <span>{message.isRead ? '· Read' : '· Sent'}</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messageEndRef} />
                </div>

                {/* Input Area - Fixed at bottom */}
                {/* Input Area - Fixed at bottom */}
                <div className="sticky bottom-0 z-20 border-t border-[var(--border-strong)] bg-[var(--bg-base)] p-3 md:p-4 pb-[calc(env(safe-area-inset-bottom)+12px)]">
                  <form onSubmit={handleSendMessage} className="relative flex items-end gap-2 p-1">
                    <input
                      autoFocus
                      value={messageDraft}
                      onChange={(e) => setMessageDraft(e.target.value)}
                      placeholder={t('chatsMessagePlaceholder')}
                      className="flex-1 bg-[var(--bg-hover)] border border-[var(--border-color)] rounded-3xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] focus:border-[var(--accent-primary)] transition-all max-h-32 placeholder:text-[var(--text-tertiary)]"
                      disabled={isSending}
                    />
                    <button
                      type="submit"
                      disabled={!canSend}
                      className="p-3 bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-full hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-all active:scale-95"
                    >
                      <Send size={18} strokeWidth={2.5} className={isSending ? 'opacity-0' : 'opacity-100'} />
                      {isSending && <div className="absolute inset-0 flex items-center justify-center"><RefreshCw size={18} className="animate-spin" /></div>}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              /* Empty State for Right Pane */
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[var(--bg-hover)]/30">
                <div className="w-24 h-24 bg-[var(--bg-active)] rounded-full flex items-center justify-center mb-6 shadow-inner">
                  <Send size={40} className="text-[var(--text-tertiary)]" />
                </div>
                <h2 className="text-xl font-black text-[var(--text-primary)] mb-2 uppercase tracking-tight">{t('chatsSelectPrompt')}</h2>
                <p className="text-[var(--text-secondary)] max-w-xs">{t('chatsSubtitle')}</p>
                <button onClick={onOpenGlobalSearch} className="mt-6 btn-premium px-6 py-2 rounded-full text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all text-center leading-snug max-w-full">
                  Find someone to chat with
                </button>
              </div>
            )}
          </div> {/* close right pane */}
        </div> {/* close flex container */}
      </div> {/* close main chat wrapper */}
    </div>
  );
};

export default ChatPage;
