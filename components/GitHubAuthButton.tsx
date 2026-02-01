import React, { useState } from 'react';
import { GithubAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../utils/firebase';
import type { Translate } from '../i18n';

interface GitHubAuthButtonProps {
    onSuccess: (email: string, fullName: string | null, provider: 'github') => void;
    onError: (error: string) => void;
    t: Translate;
    labelKey?: 'loginWithGitHub' | 'registerWithGitHub';
}

const GitHubAuthButton: React.FC<GitHubAuthButtonProps> = ({ onSuccess, onError, t, labelKey = 'loginWithGitHub' }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleGitHubLogin = async () => {
        setIsLoading(true);
        const provider = new GithubAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            if (user && user.email) {
                onSuccess(user.email, user.displayName, 'github');
            } else {
                onError('No email found from GitHub account.');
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
            let errorMessage = 'GitHub login failed.';
            if (error.code === 'auth/account-exists-with-different-credential') {
                errorMessage = 'An account already exists with the same email address. Try logging in with Google instead.';
            }
            onError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleGitHubLogin}
            disabled={isLoading}
            className={`
                w-full flex items-center justify-center gap-3 px-4 py-3 
                bg-zinc-900 dark:bg-zinc-800 
                text-white
                border border-zinc-700 dark:border-zinc-600 
                rounded-xl font-medium 
                hover:bg-zinc-800 dark:hover:bg-zinc-700 
                transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                disabled:opacity-50 disabled:cursor-not-allowed
            `}
        >
            {isLoading ? (
                <div className="w-5 h-5 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
            ) : (
                <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                    </svg>
                    <span>{t(labelKey)}</span>
                </>
            )}
        </button>
    );
};

export default GitHubAuthButton;
