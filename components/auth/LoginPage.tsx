import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { signInWithEmailAndPassword, fetchSignInMethodsForEmail } from 'firebase/auth';
import GoogleAuthButton from '../GoogleAuthButton';
import GitHubAuthButton from '../GitHubAuthButton';
import { verifyAccount, checkUserExists, lookupUser } from '../../nocodb';
import { auth } from '../../utils/firebase';
import type { NocoUser } from '../../nocodb';
import type { Translate } from '../../i18n';

interface LoginPageProps {
    onSwitch: () => void;
    onLogin: (user: NocoUser) => void;
    onForgotPassword: () => void;
    onOpenRules: () => void;
    t: Translate;
}

const LoginPage: React.FC<LoginPageProps> = ({ onSwitch, onLogin, onForgotPassword, onOpenRules, t }) => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!identifier || !password) {
            setError(t('errorFillAllFields'));
            return;
        }

        setIsLoading(true);
        setError(null);
        setInfo(null);

        try {
            const rawIdentifier = identifier.trim();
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

            await signInWithEmailAndPassword(auth, targetEmail, password);
            const verifyResult = await verifyAccount({
                username: rawIdentifier,
                email: targetEmail,
                allowEmailOnly: true,
                provider: 'password'
            });
            if (verifyResult.ok && verifyResult.user) {
                onLogin(verifyResult.user);
            } else {
                setError((verifyResult as { ok: false; error: string }).error || t('errorLoginFailed'));
            }
        } catch (err: any) {
            const code = String(err?.code || '');
            if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
                setError(t('authInvalidCredentials'));
            } else {
                setError(err.message || t('errorLoginFailed'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleOAuthSuccess = async (
        email: string,
        displayName: string | null,
        provider: 'google' | 'github'
    ) => {
        setError(null);
        setInfo(null);
        setIsLoading(true);
        try {
            const { exists } = await checkUserExists(email);
            if (!exists) {
                setError(t('authAccountNotFound'));
                setIsLoading(false);
                return;
            }

            const username = email.split('@')[0] || 'user';
            const verifyResult = await verifyAccount({
                username,
                email,
                allowEmailOnly: true,
                provider
            });
            if (verifyResult.ok && verifyResult.user) {
                onLogin(verifyResult.user);
            } else {
                const verifyResult2 = await verifyAccount({
                    username: email,
                    email,
                    allowEmailOnly: true,
                    provider
                });
                if (verifyResult2.ok && verifyResult2.user) {
                    onLogin(verifyResult2.user);
                } else {
                    const err1 = (verifyResult as { ok: false; error: string }).error;
                    const err2 = (verifyResult2 as { ok: false; error: string }).error;
                    setError(err2 || err1 || t('errorAccountNotFound'));
                }
            }
        } catch (err: any) {
            setError(err.message || t('errorOAuthFailed'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleOAuthError = (errorMessage: string) => {
        setError(errorMessage);
    };

    const handleForgotPassword = () => {
        onForgotPassword();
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
                            <h2 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Welcome Back
                            </h2>
                            <p className="text-gray-500 text-sm">
                                Enter the void of pure vibes.
                            </p>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-medium">
                                {error}
                            </div>
                        )}
                        {info && (
                            <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-xs font-medium">
                                {info}
                            </div>
                        )}

                        {/* OAuth Buttons */}
                        <div className="flex flex-col gap-3 mb-6">
                            <GoogleAuthButton
                                onSuccess={handleOAuthSuccess}
                                onError={handleOAuthError}
                                t={t}
                                labelKey="loginWithGoogle"
                            />
                            <GitHubAuthButton
                                onSuccess={handleOAuthSuccess}
                                onError={handleOAuthError}
                                t={t}
                                labelKey="loginWithGitHub"
                            />
                        </div>

                        <div className="flex items-center gap-4 mb-6">
                            <div className="flex-1 h-px bg-gray-200"></div>
                            <span className="text-gray-400 text-xs uppercase tracking-wider">or</span>
                            <div className="flex-1 h-px bg-gray-200"></div>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div className="relative">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder={t('placeholderUsernameOrEmail')}
                                    className="w-full h-11 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-[14px]"
                                />
                            </div>

                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder={t('placeholderPassword')}
                                    className="w-full h-11 pl-11 pr-11 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-[14px]"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={handleForgotPassword}
                                    className="text-xs font-medium text-blue-600 hover:underline"
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || !identifier || !password}
                                className="w-full h-11 mt-1 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-[14px] flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-900/20"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        LOG IN
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-gray-500 text-sm">
                                New here?{' '}
                                <button
                                    onClick={onSwitch}
                                    className="font-bold text-gray-900 hover:underline"
                                >
                                    Create an account
                                </button>
                            </p>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                            <button onClick={onOpenRules} className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold hover:text-gray-600 transition-colors cursor-pointer">
                                WEBSITE RULES & TERMS
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
