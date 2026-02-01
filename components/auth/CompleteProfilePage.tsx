import React, { useState } from 'react';
import { User, Mail, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { translate } from '../i18n';
import type { Locale, Translate } from '../i18n';

interface CompleteProfilePageProps {
    email: string;
    defaultFullName?: string;
    locale: Locale;
    t: Translate;
    onSubmit: (username: string, fullName: string) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    error?: string | null;
}

const CompleteProfilePage: React.FC<CompleteProfilePageProps> = ({
    email,
    defaultFullName = '',
    locale,
    t,
    onSubmit,
    onCancel,
    isLoading = false,
    error: propError
}) => {
    const [username, setUsername] = useState('');
    const [fullName, setFullName] = useState(defaultFullName);
    const [internalError, setInternalError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim() || !fullName.trim()) {
            setInternalError(t('errorFillAllFields'));
            return;
        }

        // Basic validation
        if (username.length < 3) {
            setInternalError('Username must be at least 3 characters.'); // Localization via t() needed ideally, but keeping simple for now
            return;
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            setInternalError('Username can only contain letters, numbers, and underscores.');
            return;
        }

        setInternalError(null);
        await onSubmit(username, fullName);
    };

    const finalError = propError || internalError;

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[var(--bg-base)] p-4">
            <div className="w-full max-w-md mx-auto p-8 bg-[var(--bg-surface)] rounded-2xl shadow-xl border border-[var(--border-color)]">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Complete Your Profile
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm">
                        One last step to join the community.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {finalError && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-red-600 dark:text-red-400 font-medium">{finalError}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Email (Read Only) */}
                        <div>
                            <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 ml-1">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--text-secondary)]">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    disabled
                                    className="w-full pl-12 pr-4 py-3 bg-[var(--bg-base)] text-[var(--text-disabled)] border border-[var(--border-color)] rounded-xl cursor-not-allowed text-sm font-medium"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 ml-1">
                                {t('labelFullName')}
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--text-secondary)]">
                                    <User className="w-5 h-5" />
                                </div>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-[var(--bg-active)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-xl focus:ring-2 focus:ring-[var(--accent-primary)]/20 focus:border-[var(--accent-primary)] transition-all outline-none"
                                    placeholder={t('placeholderFullName')}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 ml-1">
                                {t('labelUsername')}
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--text-secondary)]">
                                    <span className="text-[var(--text-secondary)] font-bold">@</span>
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-[var(--bg-active)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-xl focus:ring-2 focus:ring-[var(--accent-primary)]/20 focus:border-[var(--accent-primary)] transition-all outline-none"
                                    placeholder="username"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex flex-col gap-3">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/90 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <span>Complete Registration</span>
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isLoading}
                            className="w-full py-3 px-4 bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CompleteProfilePage;
