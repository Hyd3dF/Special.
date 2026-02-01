import React, { useState } from 'react';
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { sendPasswordResetEmail, fetchSignInMethodsForEmail } from 'firebase/auth';
import { auth } from '../../utils/firebase';
import { lookupUser } from '../../nocodb';
import type { Translate } from '../../i18n';

interface ForgotPasswordPageProps {
    onBack: () => void;
    t: Translate;
}

const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onBack, t }) => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        setError(null);

        try {
            const rawIdentifier = email.trim();
            let targetEmail = rawIdentifier;

            // Allow username lookup if input doesn't look like email
            if (!rawIdentifier.includes('@')) {
                const userRecord = await lookupUser(rawIdentifier);
                if (!userRecord?.email) {
                    setError(t('authAccountNotFound'));
                    setIsLoading(false);
                    return;
                }
                targetEmail = String(userRecord.email).trim().toLowerCase();
            }

            // Check sign-in methods
            const methods = await fetchSignInMethodsForEmail(auth, targetEmail);
            if (methods.length > 0 && !methods.includes('password')) {
                // Provider account
                if (methods.includes('google.com')) {
                    setError(t('loginWithGoogle'));
                } else if (methods.includes('github.com')) {
                    setError(t('loginWithGitHub'));
                } else {
                    setError('Please sign in with your social account.');
                }
                setIsLoading(false);
                return;
            }

            await sendPasswordResetEmail(auth, targetEmail);
            setIsSent(true);
        } catch (err: any) {
            const code = String(err?.code || '');
            if (code === 'auth/user-not-found') {
                setError(t('authAccountNotFound'));
            } else if (code === 'auth/invalid-email') {
                setError(t('authInvalidEmail'));
            } else {
                setError(t('authResetFailed'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden">
            {/* Full Screen Background - Elite Black with High-Quality Dynamic Elements */}
            <div className="absolute inset-0 z-0 bg-[#000000] overflow-hidden">
                {/* Dynamic Floating Text Elements - Refined Typography */}
                <div className="absolute inset-0 select-none pointer-events-none" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    <div className="absolute top-[12%] left-[8%] text-[7vw] font-black tracking-tighter text-[#111111] animate-pulse duration-[7000ms]">FREEDOM</div>
                    <div className="absolute top-[35%] right-[5%] text-[5.5vw] font-black tracking-tighter text-[#0d0d0d] animate-pulse duration-[9000ms]">CALM LIFE</div>
                    <div className="absolute bottom-[25%] left-[12%] text-[6.5vw] font-black tracking-tighter text-[#0f0f0f] animate-pulse duration-[11000ms]">PEACE</div>
                    <div className="absolute top-[55%] left-[35%] text-[4.5vw] font-black tracking-tighter text-[#0a0a0a] animate-pulse duration-[8500ms]">SAFETY</div>
                    <div className="absolute top-[18%] right-[25%] text-[5vw] font-black tracking-tighter text-[#141414] animate-pulse duration-[10500ms]">SERENITY</div>
                    <div className="absolute bottom-[8%] right-[10%] text-[8vw] font-black tracking-tighter text-[#080808] animate-pulse duration-[13000ms]">TRANSPARENCY</div>
                </div>

                {/* Ultra-subtle texture/glow for depth */}
                <div className="absolute top-[-15%] left-[-15%] w-[50%] h-[50%] bg-[#1e293b]/5 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-15%] right-[-15%] w-[50%] h-[50%] bg-[#0f172a]/5 rounded-full blur-[120px]"></div>
            </div>

            {/* Modal Card */}
            <div className="w-full max-w-5xl bg-white dark:bg-[#0f141f] rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row relative z-10 min-h-[600px]">

                {/* Left Side - Image Only */}
                <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
                    <img
                        src="/login_bg.png"
                        alt="Background"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[#0f172a]/10 mix-blend-multiply"></div>
                </div>

                {/* Right Panel - Form */}
                <div className="flex-1 flex items-center justify-center bg-white dark:bg-[#ffffff] p-8 lg:p-12">
                    <div className="w-full max-w-[360px]">

                        {/* Branding - Moved to Right Side */}
                        <div className="hidden lg:flex flex-col items-center text-center mb-8">
                            <img src="/logo.png" alt="Oroya" className="w-12 h-12 mb-4" />
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none uppercase" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                OROYA PROTOCOLS
                            </h1>
                        </div>

                        {/* Mobile Logo */}
                        <div className="lg:hidden text-center mb-8">
                            <img src="/logo.png" alt="Oroya" className="w-10 h-10 mx-auto mb-4" />
                        </div>

                        <div className="mb-8 text-center lg:text-left">
                            <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 text-sm font-medium">
                                <ArrowLeft size={16} />
                                {t('actionsBack')}
                            </button>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                {t('settingsSecurityTitle')}
                            </h2>
                            <p className="text-gray-500 text-sm">
                                {isSent ? t('authResetEmailSentDesc') : t('resetVerifySubtitle')}
                            </p>
                        </div>

                        {isSent ? (
                            <div className="text-center animate-[fadeIn_0.5s_ease-out]">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                                    <CheckCircle size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{t('authResetEmailSent')}</h3>
                                <p className="text-gray-500 mb-8">{t('authResetEmailSentDesc')}</p>
                                <button
                                    onClick={onBack}
                                    className="w-full h-11 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-[14px] transition-all shadow-lg shadow-gray-900/20"
                                >
                                    {t('authLogIn')}
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                {error && (
                                    <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-medium">
                                        {error}
                                    </div>
                                )}

                                <div className="relative">
                                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder={t('authUsernameOrEmailPlaceholder')}
                                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-[14px]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading || !email}
                                    className="w-full h-11 mt-1 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-[14px] flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-900/20"
                                >
                                    {isLoading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            {t('authSendResetLink')}
                                            <ArrowRight size={16} />
                                        </>
                                    )}
                                </button>
                            </form>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
