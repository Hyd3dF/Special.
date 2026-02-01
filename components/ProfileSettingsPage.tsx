import React, { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronDown, EyeOff, Check, AlertCircle, Shield, Users, Layout, Lock, Edit3 } from 'lucide-react';
import type { NocoUser } from '../nocodb';
import { getPrivacy, upsertPrivacy, checkUsernameAvailable, changeDisplayName } from '../nocodb';
import type { Translate } from '../i18n';

type ProfileSettingsPageProps = {
    authUser: NocoUser | null;
    isPremiumUser?: boolean;
    onBack: () => void;
    onNameChanged?: (user: NocoUser) => void;
    t: Translate;
};

const ProfileSettingsPage: React.FC<ProfileSettingsPageProps> = ({
    authUser,
    isPremiumUser = false,
    onBack,
    onNameChanged,
    t
}) => {
    // Privacy state
    const [isPrivate, setIsPrivate] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    // Change Name state
    const [isNameExpanded, setIsNameExpanded] = useState(false);
    const [newFullName, setNewFullName] = useState('');
    const [newUsername, setNewUsername] = useState('');
    const [isCheckingUsername, setIsCheckingUsername] = useState(false);
    const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
    const [usernameError, setUsernameError] = useState('');
    const [isChangingName, setIsChangingName] = useState(false);
    const [nameStatus, setNameStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [nameMessage, setNameMessage] = useState('');

    const currentUserId = authUser?.or || authUser?.Id;
    const currentUsername = authUser?.username;
    const currentFullName = authUser?.full_name;
    const canUsePrivacy = Boolean(isPremiumUser);
    const effectiveIsPrivate = canUsePrivacy ? isPrivate : false;

    // Initialize name fields with current values
    useEffect(() => {
        if (authUser) {
            setNewFullName(authUser.full_name || '');
            setNewUsername(authUser.username || '');
        }
    }, [authUser]);

    useEffect(() => {
        if (!currentUserId) {
            setIsLoading(false);
            return;
        }

        const loadPrivacy = async () => {
            try {
                const record = await getPrivacy(String(currentUserId));
                if (record) {
                    const value = record.is_private;
                    setIsPrivate(value === true || value === 1 || value === '1' || value === 'true');
                }
            } catch (error) {
                console.warn('[ProfileSettings] Could not load privacy:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadPrivacy();
    }, [currentUserId]);

    // Debounced username availability check
    useEffect(() => {
        const trimmedUsername = newUsername.trim();

        // Reset if empty or same as current
        if (!trimmedUsername || trimmedUsername === currentUsername) {
            setUsernameAvailable(null);
            setUsernameError('');
            return;
        }

        // Validate format
        if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
            setUsernameError(t('usernameFormatError'));
            setUsernameAvailable(false);
            return;
        }

        // Validate length
        if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
            setUsernameError(t('usernameLengthError'));
            setUsernameAvailable(false);
            return;
        }

        setUsernameError('');
        setIsCheckingUsername(true);

        const timeoutId = setTimeout(async () => {
            try {
                const result = await checkUsernameAvailable(trimmedUsername, String(currentUserId || ''));
                setUsernameAvailable(result.available);
                if (!result.available) {
                    setUsernameError(t('usernameTaken'));
                }
            } catch (error) {
                console.warn('[ProfileSettings] Username check failed:', error);
                setUsernameAvailable(null);
            } finally {
                setIsCheckingUsername(false);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [newUsername, currentUsername, currentUserId, t]);

    const handleToggle = async () => {
        if (!currentUserId || !currentUsername) {
            return;
        }
        if (!canUsePrivacy) {
            setStatus('error');
            setMessage(t('profilePrivacyPremiumDescription'));
            return;
        }

        const newValue = !isPrivate;
        setIsPrivate(newValue);
        setStatus('idle');
        setMessage('');
        setIsSaving(true);

        try {
            await upsertPrivacy({
                userId: String(currentUserId),
                username: String(currentUsername),
                isPrivate: newValue
            });
            setStatus('success');
            setMessage(t('privacySaveSuccess'));
            setTimeout(() => setStatus('idle'), 3000);
        } catch (error) {
            setIsPrivate(!newValue);
            setStatus('error');
            setMessage(t('privacySaveError'));
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangeName = async () => {
        if (!currentUserId) return;

        const trimmedFullName = newFullName.trim();
        const trimmedUsername = newUsername.trim();

        if (!trimmedFullName || !trimmedUsername) {
            setNameStatus('error');
            setNameMessage(t('fillAllFields'));
            return;
        }

        // Validate username format
        if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
            setNameStatus('error');
            setNameMessage(t('usernameFormatError'));
            return;
        }

        if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
            setNameStatus('error');
            setNameMessage(t('usernameLengthError'));
            return;
        }

        // REMOVED: Stale frontend state check blocking the submit. We will rely on backend validation.
        // if (trimmedUsername !== currentUsername && usernameAvailable === false) {
        //     setNameStatus('error');
        //     setNameMessage(t('usernameTaken'));
        //     return;
        // }

        setIsChangingName(true);
        setNameStatus('idle');
        setNameMessage('');

        try {
            const result = await changeDisplayName({
                userId: String(currentUserId),
                newFullName: trimmedFullName,
                newUsername: trimmedUsername
            });

            if (result.ok && result.user) {
                setNameStatus('success');
                setNameMessage(t('changeNameSuccess'));
                if (onNameChanged) {
                    onNameChanged(result.user);
                }
                setTimeout(() => setNameStatus('idle'), 3000);
            } else {
                const errorResult = result as { ok: false; error: string };
                setNameStatus('error');
                setNameMessage(errorResult.error || t('changeNameError'));
            }
        } catch (error) {
            setNameStatus('error');
            setNameMessage(t('changeNameError'));
        } finally {
            setIsChangingName(false);
        }
    };

    const canSaveName = newFullName.trim() && newUsername.trim() &&
        (usernameAvailable !== false || newUsername.trim() === currentUsername) &&
        !isCheckingUsername && !isChangingName;

    return (
        <div className="min-h-screen bg-[var(--bg-base)]">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-[var(--bg-base)]/95 backdrop-blur-sm border-b border-[var(--border-color)] px-4 py-3 flex items-center gap-3">
                <button
                    onClick={onBack}
                    className="p-2 -ml-2 rounded-full hover:bg-[var(--bg-hover)] transition-colors"
                >
                    <ChevronLeft size={20} className="text-[var(--text-primary)]" />
                </button>
                <h1 className="text-lg font-bold text-[var(--text-primary)]">{t('profilePrivacyTitle')}</h1>
            </div>

            <div className="max-w-2xl mx-auto p-4 space-y-4">
                {/* Change Name Button */}
                <button
                    onClick={() => setIsNameExpanded(!isNameExpanded)}
                    className="w-full bg-[var(--bg-base)] border border-[var(--border-color)] rounded-xl p-4 hover:bg-[var(--bg-hover)] transition-all text-left shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-[var(--bg-active)] border border-[var(--border-color)]">
                                <Edit3 size={22} className="text-[var(--text-primary)]" />
                            </div>
                            <div>
                                <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                                    {t('changeNameTitle')}
                                </h3>
                                <p className="text-[13px] text-[var(--text-secondary)]">
                                    {t('changeNameDescription')}
                                </p>
                            </div>
                        </div>
                        <ChevronDown
                            size={20}
                            className={`text-[var(--text-tertiary)] transition-transform duration-300 ${isNameExpanded ? 'rotate-180' : ''}`}
                        />
                    </div>
                </button>

                {/* Change Name Expanded Panel */}
                {isNameExpanded && (
                    <div className="bg-[var(--bg-base)] border border-[var(--border-color)] rounded-xl overflow-hidden shadow-sm animate-[fadeIn_0.2s_ease-out]">
                        <div className="p-4 space-y-4">
                            {/* Display Name Input */}
                            <div>
                                <label className="block text-[14px] font-medium text-[var(--text-primary)] mb-2">
                                    {t('newDisplayName')}
                                </label>
                                <input
                                    type="text"
                                    value={newFullName}
                                    onChange={(e) => setNewFullName(e.target.value)}
                                    disabled={isChangingName}
                                    className={`w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-base)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all ${isChangingName ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    placeholder={currentFullName || ''}
                                />
                            </div>

                            {/* Username Input */}
                            <div>
                                <label className="block text-[14px] font-medium text-[var(--text-primary)] mb-2">
                                    {t('newUsername')}
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={newUsername}
                                        onChange={(e) => setNewUsername(e.target.value.replace(/\s/g, ''))}
                                        disabled={isChangingName}
                                        className={`w-full px-4 py-3 rounded-xl border bg-[var(--bg-base)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 transition-all ${usernameError
                                            ? 'border-red-400 focus:ring-red-400'
                                            : usernameAvailable === true
                                                ? 'border-green-400 focus:ring-green-400'
                                                : 'border-[var(--border-color)] focus:ring-[var(--accent-primary)]'
                                            } ${isChangingName ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        placeholder={currentUsername || ''}
                                    />
                                    {isCheckingUsername && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <svg className="w-5 h-5 animate-spin text-[var(--text-tertiary)]" viewBox="0 0 24 24" fill="none">
                                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                                                <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" opacity="0.75" />
                                            </svg>
                                        </div>
                                    )}
                                    {!isCheckingUsername && usernameAvailable === true && newUsername !== currentUsername && (
                                        <Check size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
                                    )}
                                </div>
                                {usernameError && (
                                    <p className="mt-1 text-[12px] text-red-500">{usernameError}</p>
                                )}
                                {usernameAvailable === true && newUsername !== currentUsername && !usernameError && (
                                    <p className="mt-1 text-[12px] text-green-500">{t('usernameAvailable')}</p>
                                )}
                            </div>

                            {/* Save Button */}
                            <button
                                onClick={handleChangeName}
                                disabled={!canSaveName}
                                className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all ${canSaveName
                                    ? 'bg-[var(--accent-primary)] hover:opacity-90 cursor-pointer'
                                    : 'bg-[var(--text-tertiary)] cursor-not-allowed opacity-50'
                                    }`}
                            >
                                {isChangingName ? t('changeNameSaving') : t('saveNameButton')}
                            </button>

                            {/* Status Message */}
                            {nameStatus !== 'idle' && (
                                <div className={`flex items-center gap-2 pt-2`}>
                                    {nameStatus === 'success' ? (
                                        <Check size={16} className="text-green-500" />
                                    ) : (
                                        <AlertCircle size={16} className="text-red-500" />
                                    )}
                                    <span className={`text-[13px] ${nameStatus === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {nameMessage}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Main Privacy Button */}
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full bg-[var(--bg-base)] border border-[var(--border-color)] rounded-xl p-4 hover:bg-[var(--bg-hover)] transition-all text-left shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-[var(--bg-active)] border border-[var(--border-color)]">
                                <EyeOff size={22} className="text-[var(--text-primary)]" />
                            </div>
                            <div>
                                <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                                    {t('profilePrivacyToggle')}
                                </h3>
                                <p className="text-[13px] text-[var(--text-secondary)]">
                                    {canUsePrivacy
                                        ? (effectiveIsPrivate ? t('profilePrivacyOn') : t('profilePrivacyOff'))
                                        : t('profilePrivacyPremiumRequired')}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {!canUsePrivacy && (
                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                                    Premium
                                </span>
                            )}
                            <ChevronDown
                                size={20}
                                className={`text-[var(--text-tertiary)] transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                            />
                        </div>
                    </div>
                </button>

                {/* Expanded Panel */}
                {isExpanded && (
                    <div className="bg-[var(--bg-base)] border border-[var(--border-color)] rounded-xl overflow-hidden shadow-sm animate-[fadeIn_0.2s_ease-out]">
                        {!canUsePrivacy && (
                            <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 flex items-start gap-3">
                                <Lock size={16} className="text-amber-600 mt-0.5" />
                                <div>
                                    <p className="text-[14px] font-semibold text-amber-700">
                                        {t('profilePrivacyPremiumRequired')}
                                    </p>
                                    <p className="text-[12px] text-amber-700/80">
                                        {t('profilePrivacyPremiumDescription')}
                                    </p>
                                </div>
                            </div>
                        )}
                        {/* Toggle Section */}
                        <div className="p-4 border-b border-[var(--border-color)]">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[15px] font-medium text-[var(--text-primary)]">
                                        {effectiveIsPrivate ? t('profilePrivacyOn') : t('profilePrivacyOff')}
                                    </p>
                                    <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                                        {t('profilePrivacyDescription')}
                                    </p>
                                </div>

                                <button
                                    onClick={handleToggle}
                                    disabled={isLoading || isSaving || !canUsePrivacy}
                                    aria-disabled={isLoading || isSaving || !canUsePrivacy}
                                    className={`relative w-14 h-8 rounded-full transition-all duration-300 focus:outline-none flex-shrink-0 ml-4 ${effectiveIsPrivate
                                        ? 'bg-[var(--accent-primary)]'
                                        : 'bg-[var(--text-tertiary)]'
                                        } ${(isLoading || isSaving || !canUsePrivacy) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                    <span
                                        className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 flex items-center justify-center ${effectiveIsPrivate ? 'translate-x-6' : 'translate-x-0'
                                            }`}
                                    >
                                        {isSaving && (
                                            <svg className="w-3 h-3 animate-spin text-[var(--text-tertiary)]" viewBox="0 0 24 24" fill="none">
                                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                                                <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" opacity="0.75" />
                                            </svg>
                                        )}
                                    </span>
                                </button>
                            </div>

                            {/* Status Message */}
                            {status !== 'idle' && (
                                <div className={`flex items-center gap-2 mt-3 pt-3 border-t border-[var(--border-color)]`}>
                                    {status === 'success' ? (
                                        <Check size={16} className="text-green-500" />
                                    ) : (
                                        <AlertCircle size={16} className="text-orange-500" />
                                    )}
                                    <span className={`text-[13px] ${status === 'success' ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                                        {message}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Rules List */}
                        <div className="p-4 bg-[var(--bg-active)]">
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <Shield size={16} className="text-[var(--text-tertiary)] flex-shrink-0" />
                                    <p className="text-[14px] text-[var(--text-secondary)]">
                                        {t('profilePrivacyRule1')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Users size={16} className="text-[var(--text-tertiary)] flex-shrink-0" />
                                    <p className="text-[14px] text-[var(--text-secondary)]">
                                        {t('profilePrivacyRule2')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Layout size={16} className="text-[var(--text-tertiary)] flex-shrink-0" />
                                    <p className="text-[14px] text-[var(--text-secondary)]">
                                        {t('profilePrivacyRule3')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Lock size={16} className="text-[var(--text-tertiary)] flex-shrink-0" />
                                    <p className="text-[14px] text-[var(--text-secondary)]">
                                        {t('profilePrivacyRule4')}
                                    </p>
                                </div>
                            </div>

                            {/* Note */}
                            <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                                <div className="flex items-start gap-2">
                                    <AlertCircle size={14} className="text-[var(--text-tertiary)] mt-0.5 flex-shrink-0" />
                                    <p className="text-[12px] text-[var(--text-tertiary)] leading-relaxed">
                                        {t('profilePrivacyNote')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfileSettingsPage;
