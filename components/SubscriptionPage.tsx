import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Check, Loader2, PenTool, Rocket, Star, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { verifyAccount } from '../nocodb';
import type { NocoUser } from '../nocodb';
import { getPremiumSubscriptionInfo } from '../utils/subscription';

type SubscriptionPageProps = {
    onBack?: () => void;
    t?: (key: string) => string;
    locale?: string;
    authUser?: NocoUser | null;
};

type BillingCycle = 'monthly' | 'yearly';

const SubscriptionPage: React.FC<SubscriptionPageProps> = ({ onBack, t, authUser }) => {
    const navigate = useNavigate();
    const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('monthly');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [invoiceId, setInvoiceId] = useState<string | null>(null);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const subscriptionInfo = useMemo(() => getPremiumSubscriptionInfo(authUser ?? null), [authUser]);
    const activeCycle = subscriptionInfo.cycle;
    const expiresLabel = subscriptionInfo.expiresAt
        ? new Date(subscriptionInfo.expiresAt).toLocaleDateString()
        : '';
    const canSelectMonthly = !subscriptionInfo.isActive;
    const canSelectYearly = !subscriptionInfo.isActive || activeCycle === 'monthly';

    const premiumLabel = t ? t('navPremium') : 'Premium';
    const authUserId = String(authUser?.or || authUser?.Id || '').trim();
    const authUsername = String(authUser?.username || '').trim();
    const authEmail = String(authUser?.email || '').trim();

    const handleBack = () => {
        if (onBack) {
            onBack();
            return;
        }
        window.history.back();
    };

    const premiumFeatures = [
        {
            title: 'Red verified badge',
            description: 'Red tick appears next to your name and posts.',
            icon: BadgeCheck
        },
        {
            title: '1000-character posts',
            description: 'Write longer posts without cutting your message.',
            icon: PenTool
        },
        {
            title: '4x visibility boost',
            description: 'Premium posts reach more people in Feed and Explore.',
            icon: Rocket
        }
    ];

    const handleSubscribe = async (cycle: BillingCycle) => {
        if (isLoading) {
            return;
        }

        setSelectedCycle(cycle);
        setError(null);

        const canProceed = cycle === 'yearly' ? canSelectYearly : canSelectMonthly;
        if (!canProceed) {
            if (subscriptionInfo.isActive) {
                if (activeCycle === 'monthly' && cycle === 'monthly') {
                    setError(`You already have an active Monthly plan${expiresLabel ? ` until ${expiresLabel}` : ''}. Upgrade to Yearly or wait for it to expire.`);
                } else if (activeCycle === 'yearly') {
                    setError(`Your Premium plan is already active${expiresLabel ? ` until ${expiresLabel}` : ''}. You can renew after it expires.`);
                } else {
                    setError('Your Premium plan is already active. You can renew after it expires.');
                }
            }
            return;
        }

        if (!authUserId || !authUsername || !authEmail) {
            setError('Sign in with your account to continue.');
            if (!authUserId) {
                navigate('/login');
            }
            return;
        }

        setIsLoading(true);
        try {
            const result = await verifyAccount({ username: authUsername, email: authEmail });
            if (!result.ok) {
                const errorMsg = 'error' in result ? result.error : 'Account could not be verified.';
                setError(errorMsg);
                return;
            }

            const resolvedUserId = String(result.user?.or || result.user?.Id || authUserId);
            const response = await fetch('/api/create-payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: resolvedUserId,
                    email: authEmail,
                    plan: 'premium',
                    billingCycle: cycle
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Payment error');
            }

            if (data.invoiceId) {
                setInvoiceId(data.invoiceId);
                setPaymentModalOpen(true);
            } else {
                throw new Error('Invoice ID not received');
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Payment error occurred.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const renderCard = (cycle: BillingCycle) => {
        const isMonthly = cycle === 'monthly';
        const isSelected = selectedCycle === cycle;
        const price = isMonthly ? '$9.99' : '$70';
        const isSelectable = cycle === 'monthly' ? canSelectMonthly : canSelectYearly;
        const isCurrent = subscriptionInfo.isActive && activeCycle === cycle;
        const actionLabel = isCurrent ? 'Current plan' : isSelected ? 'Selected' : isSelectable ? 'Select' : 'Unavailable';

        return (
            <button
                type="button"
                onClick={() => {
                    if (isSelectable) {
                        setSelectedCycle(cycle);
                    }
                }}
                disabled={!isSelectable}
                className={`w-full rounded-2xl border p-4 text-left transition ${isSelected
                    ? 'border-blue-500/60 bg-blue-50/40 shadow-sm'
                    : 'border-[var(--border-color)] bg-[var(--bg-base)]'
                    } ${!isSelectable ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                            {isMonthly ? 'Monthly' : 'Yearly'}
                        </div>
                        <div className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                            {premiumLabel}
                        </div>
                    </div>
                    <div className="text-right">
                        {!isMonthly && (
                            <div className="text-xs text-[var(--text-secondary)] line-through">$100</div>
                        )}
                        <div className="text-xl font-semibold text-[var(--text-primary)]">{price}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                            {isMonthly ? 'per month' : 'per year'}
                        </div>
                    </div>
                </div>
                {!isMonthly && (
                    <div className="mt-2 inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600">
                        Save $30
                    </div>
                )}
                <div className="mt-3">
                    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold transition ${isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-[var(--bg-hover)] text-[var(--text-secondary)]'
                        }`}
                    >
                        <Check size={12} />
                        {actionLabel}
                    </div>
                </div>
            </button>
        );
    };

    useEffect(() => {
        if (!canSelectMonthly && selectedCycle === 'monthly' && canSelectYearly) {
            setSelectedCycle('yearly');
        }
    }, [canSelectMonthly, canSelectYearly, selectedCycle]);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[var(--bg-base)] text-[var(--text-primary)]">
            <div className="pointer-events-none absolute -top-24 right-[-60px] h-64 w-64 rounded-full bg-sky-500/15 blur-3xl" />
            <div className="pointer-events-none absolute left-[-80px] top-24 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />

            <div className="relative z-10 mx-auto max-w-5xl px-4 pb-12 pt-6">
                <div className="flex items-center justify-between">
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]"
                    >
                        <ArrowLeft size={14} />
                        Back
                    </button>
                </div>

                <div className="mt-6 text-center" style={{ animation: 'riseIn 0.6s ease both' }}>
                    <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-blue-500/30">
                        <Star size={20} />
                    </div>
                    <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)] md:text-3xl">
                        Premium membership
                    </h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
                        Red badge, 1000 characters, and 4x visibility boost.
                    </p>
                </div>

                <div
                    className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)]/90 p-4 shadow-[var(--shadow-sm)] backdrop-blur"
                    style={{ animation: 'riseIn 0.6s ease both', animationDelay: '0.08s' }}
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        {renderCard('monthly')}
                        {renderCard('yearly')}
                    </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {premiumFeatures.map((feature) => {
                        const Icon = feature.icon;
                        return (
                            <div
                                key={feature.title}
                                className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)]/90 p-4 shadow-sm backdrop-blur"
                            >
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-active)]">
                                    <Icon size={16} />
                                </div>
                                <div className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                                    {feature.title}
                                </div>
                                <div className="mt-1 text-xs text-[var(--text-secondary)]">
                                    {feature.description}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)]/90 p-4 shadow-[var(--shadow-sm)] backdrop-blur">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                                Selected plan
                            </div>
                            <div className="text-base font-semibold text-[var(--text-primary)]">
                                {premiumLabel} {selectedCycle === 'monthly' ? 'Monthly' : 'Yearly'}
                            </div>
                        </div>
                        <div className="text-2xl font-semibold text-[var(--text-primary)]">
                            {selectedCycle === 'monthly' ? '$9.99' : '$70'}
                            <span className="ml-1 text-xs font-medium text-[var(--text-secondary)]">
                                {selectedCycle === 'monthly' ? '/month' : '/year'}
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={() => handleSubscribe(selectedCycle)}
                        disabled={isLoading || !(selectedCycle === 'yearly' ? canSelectYearly : canSelectMonthly)}
                        className="mt-4 w-full rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-70"
                    >
                        {isLoading ? (
                            <span className="inline-flex items-center gap-2">
                                <Loader2 size={14} className="animate-spin" />
                                Processing...
                            </span>
                        ) : (
                            'Continue to Payment'
                        )}
                    </button>

                    {error && (
                        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                            {error}
                        </div>
                    )}

                    {subscriptionInfo.isActive && !error && (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-700">
                            Premium is active{expiresLabel ? ` until ${expiresLabel}` : ''}.
                            {activeCycle === 'monthly' && ' Upgrade to Yearly or wait for it to expire.'}
                            {activeCycle === 'yearly' && ' You can renew after it expires.'}
                            {!activeCycle && ' You can renew after it expires.'}
                        </div>
                    )}
                </div>
            </div>

            {paymentModalOpen && invoiceId && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4">
                    <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-base)] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-3 py-2">
                            <div className="text-xs font-semibold text-[var(--text-primary)]">
                                {premiumLabel} {selectedCycle === 'monthly' ? 'Monthly' : 'Yearly'}
                            </div>
                            <button
                                onClick={() => setPaymentModalOpen(false)}
                                className="rounded-full p-1 hover:bg-[var(--bg-hover)]"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="flex max-h-[80vh] justify-center overflow-auto py-2">
                            <iframe
                                src={`https://nowpayments.io/embeds/payment-widget?iid=${invoiceId}`}
                                width="360"
                                height="620"
                                frameBorder="0"
                                scrolling="no"
                                style={{ overflowY: 'hidden', maxWidth: '100%' }}
                                title="Payment Widget"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionPage;
