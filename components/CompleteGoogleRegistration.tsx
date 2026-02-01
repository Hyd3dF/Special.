import React, { useState } from 'react';
import { User, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import { translate } from '../i18n';
import type { Locale } from '../i18n';

interface CompleteGoogleRegistrationProps {
    email: string;
    defaultFullName: string;
    locale: Locale;
    onSubmit: (username: string, fullName: string) => Promise<void>;
    onCancel: () => void;
}

const CompleteGoogleRegistration: React.FC<CompleteGoogleRegistrationProps> = ({
    email,
    defaultFullName,
    locale,
    onSubmit,
    onCancel
}) => {
    const [username, setUsername] = useState('');
    const [fullName, setFullName] = useState(defaultFullName);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const t = (key: string) => translate(locale, key as any);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim() || !fullName.trim()) {
            setError(t('fillAllFields'));
            return;
        }

        // Basic validation
        if (username.length < 3) {
            setError('Kullanıcı adı en az 3 karakter olmalıdır.');
            return;
        }

        setError(null);
        setIsSubmitting(true);
        try {
            await onSubmit(username, fullName);
        } catch (err: any) {
            setError(err.message || 'Bir hata oluştu.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
                    Kayıdı Tamamla
                </h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                    Google hesabınız doğrulandı. Lütfen sitemizde kullanacağınız bilgileri belirleyin.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    </div>
                )}

                <div>
                    {/* Email (Read Only) */}
                    <div className="relative mb-4">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                            <Mail className="w-5 h-5" />
                        </div>
                        <input
                            type="email"
                            value={email}
                            disabled
                            className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 rounded-xl cursor-not-allowed"
                        />
                    </div>

                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 ml-1">
                        {t('labelFullName')}
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                            <User className="w-5 h-5" />
                        </div>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                            placeholder={t('placeholderFullName')}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 ml-1">
                        {t('labelUsername')}
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                            <span className="text-zinc-500 font-bold">@</span>
                        </div>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                            placeholder="username"
                            required
                        />
                    </div>
                </div>

                <div className="pt-2 flex flex-col gap-3">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
                    >
                        {isSubmitting ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>Kayıdı Tamamla</span>
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="w-full py-3 px-4 bg-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 font-medium transition-colors"
                    >
                        İptal
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CompleteGoogleRegistration;
