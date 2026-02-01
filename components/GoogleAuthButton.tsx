import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { translate } from '../i18n';
import type { Translate } from '../i18n';

interface GoogleAuthButtonProps {
    onSuccess: (email: string, fullName: string | null, provider: 'google') => void;
    onError: (error: string) => void;
    t: Translate;
    labelKey?: 'loginWithGoogle' | 'registerWithGoogle';
}

const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({ onSuccess, onError, t, labelKey = 'loginWithGoogle' }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            if (user && user.email) {
                onSuccess(user.email, user.displayName, 'google');
            } else {
                onError('No email found from Google account.');
            }
        } catch (error: any) {
            // Silently ignore popup-related errors - these are expected user actions
            const silentErrors = [
                'auth/popup-closed-by-user',
                'auth/cancelled-popup-request',
                'auth/popup-blocked',
                'auth/user-cancelled'
            ];
            if (silentErrors.includes(error.code)) {
                return;
            }

            // Handle other errors without console logging for security
            let errorMessage = 'Google login failed.';
            if (error.code === 'auth/account-exists-with-different-credential') {
                errorMessage = 'An account already exists with the same email address. Try logging in with GitHub instead.';
            }
            onError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className={`
        w-full flex items-center justify-center gap-3 px-4 py-3 
        bg-white dark:bg-zinc-800 
        text-zinc-700 dark:text-zinc-200 
        border border-zinc-200 dark:border-zinc-700 
        rounded-xl font-medium 
        hover:bg-zinc-50 dark:hover:bg-zinc-700 
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-indigo-500/20
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
        >
            {isLoading ? (
                <div className="w-5 h-5 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
            ) : (
                <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                        />
                    </svg>
                    <span>{t(labelKey)}</span>
                </>
            )}
        </button>
    );
};

export default GoogleAuthButton;
