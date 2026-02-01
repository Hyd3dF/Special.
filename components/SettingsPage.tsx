import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Instagram, Languages, Link2, MessageCircle, Music2, Palette, Send, ShieldCheck, UserRound, Check, ChevronRight, Globe, Sparkles, CreditCard, Mail, User, X, AlertCircle, Loader2, Zap, Star, Crown } from 'lucide-react';
import type { NocoUser } from '../nocodb';
import { verifyAccount } from '../nocodb';
import { auth } from '../utils/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getPremiumSubscriptionInfo } from '../utils/subscription';
import { themeOptions, type ThemeMode } from '../settingsData';
import { localeOptions, type Locale, type Translate } from '../i18n';
import type { SocialLinks } from '../types';

type SettingsPageProps = {
  authUser: NocoUser | null;
  avatarLetters: string;
  onBack: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  socialLinks: SocialLinks;
  isSocialLinksLoading: boolean;
  onSaveSocialLinks: (payload: SocialLinks) => Promise<void>;
  t: Translate;
  onLogout?: () => void;
};

type SectionId = 'subscription' | 'profile' | 'social' | 'security' | 'theme' | 'language';


const SettingsPage: React.FC<SettingsPageProps> = ({
  authUser,
  avatarLetters,
  onBack,
  theme,
  onThemeChange,
  locale,
  onLocaleChange,
  socialLinks,
  isSocialLinksLoading,
  onSaveSocialLinks,
  onLogout,
  t
}) => {
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);

  const [socialStatus, setSocialStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [socialMessage, setSocialMessage] = useState('');
  const [isSocialSaving, setIsSocialSaving] = useState(false);
  const [socialDraft, setSocialDraft] = useState<SocialLinks>(socialLinks);

  // Subscription form state
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'premium' | 'pro'>('premium');
  const isSubFormValid = subName.trim().length >= 2 && subEmail.trim().includes('@');

  // Modal and verification state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showProviderSelection, setShowProviderSelection] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<'nowpayments' | 'blockbee'>('nowpayments');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [paymentToken, setPaymentToken] = useState<string>('');
  const [isCreatingBlockBeePayment, setIsCreatingBlockBeePayment] = useState(false);
  const [verifiedUserId, setVerifiedUserId] = useState<string | null>(null);
  const subscriptionInfo = useMemo(() => getPremiumSubscriptionInfo(authUser), [authUser]);

  // Invoice IDs from env
  const premiumInvoiceId = import.meta.env.VITE_NOWPAYMENTS_INVOICE_ID || '5304611989';
  const proInvoiceId = import.meta.env.VITE_NOWPAYMENTS_PRO_INVOICE_ID || '6064692075';
  const activeInvoiceId = selectedPlan === 'premium' ? premiumInvoiceId : proInvoiceId;

  // Generate cryptographic token for secure payment URL
  const generatePaymentToken = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    const planCode = selectedPlan === 'premium' ? 'px' : 'rx';
    const userHash = btoa(subName.slice(0, 3) + subEmail.slice(0, 5)).replace(/=/g, '').substring(0, 8);
    return `${planCode}_${timestamp}_${random}_${userHash}_${crypto.randomUUID().split('-')[0]}`;
  };

  // Update URL when plan changes
  useEffect(() => {
    if (activeSection === 'subscription') {
      const token = generatePaymentToken();
      setPaymentToken(token);
      window.history.replaceState(null, '', `/settings/subscribe/${selectedPlan}/${token}`);
    }
  }, [selectedPlan, activeSection]);

  // Verify user and show payment modal
  const handleVerifyAndPay = async () => {
    if (!isSubFormValid) return;

    setIsVerifying(true);
    setVerifyError(null);

    if (subscriptionInfo.isActive && selectedPlan === 'premium') {
      const expiresLabel = subscriptionInfo.expiresAt
        ? new Date(subscriptionInfo.expiresAt).toLocaleDateString(locale)
        : '';
      const message = locale === 'tr'
        ? `Premium aboneliğiniz zaten aktif${expiresLabel ? ` (bitiş: ${expiresLabel})` : ''}.`
        : `You already have an active Premium subscription${expiresLabel ? ` (ends ${expiresLabel})` : ''}.`;
      setVerifyError(message);
      setIsVerifying(false);
      return;
    }

    try {
      const result = await verifyAccount({
        username: subName.trim(),
        email: subEmail.trim()
      });

      if (result.ok) {
        // User verified - save info and show provider selection
        const userId = result.user?.or || result.user?.Id;
        setVerifiedUserId(userId);
        localStorage.setItem('subscription_pending', JSON.stringify({
          name: subName.trim(),
          email: subEmail.trim(),
          userId: userId,
          plan: selectedPlan,
          planPrice: selectedPlan === 'premium' ? 9.99 : 15,
          timestamp: new Date().toISOString()
        }));
        setShowProviderSelection(true);
      } else {
        // Verification failed
        const errorMsg = 'error' in result ? result.error : (locale === 'tr' ? 'Kullanıcı adı veya e-posta doğrulanamadı.' : 'Username or email could not be verified.');
        setVerifyError(errorMsg);
      }
    } catch (error) {
      setVerifyError(locale === 'tr' ? 'Bir hata oluştu. Lütfen tekrar deneyin.' : 'An error occurred. Please try again.');
      console.error('[Subscription] Verification error:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle provider selection and proceed to payment
  const handleProviderSelect = async (provider: 'nowpayments' | 'blockbee') => {
    setSelectedProvider(provider);

    if (provider === 'nowpayments') {
      // Use existing NOWPayments flow
      setShowProviderSelection(false);
      setShowPaymentModal(true);
    } else if (provider === 'blockbee') {
      // Create BlockBee payment session
      setIsCreatingBlockBeePayment(true);
      try {
        const response = await fetch('/api/blockbee-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            plan: selectedPlan,
            userId: verifiedUserId,
            email: subEmail.trim(),
            username: subName.trim()
          })
        });

        const result = await response.json();

        if (result.success && result.paymentUrl) {
          // Store session info for verification
          localStorage.setItem('blockbee_payment_session', JSON.stringify({
            sessionToken: result.sessionToken,
            paymentId: result.paymentId,
            plan: selectedPlan,
            createdAt: new Date().toISOString()
          }));
          // Redirect to BlockBee checkout
          window.open(result.paymentUrl, '_blank', 'noopener,noreferrer');
          setShowProviderSelection(false);
        } else {
          setVerifyError(result.error || (locale === 'tr' ? 'Ödeme oluşturulamadı.' : 'Failed to create payment.'));
        }
      } catch (error) {
        console.error('[Subscription] BlockBee payment error:', error);
        setVerifyError(locale === 'tr' ? 'Bir hata oluştu. Lütfen tekrar deneyin.' : 'An error occurred. Please try again.');
      } finally {
        setIsCreatingBlockBeePayment(false);
      }
    }
  };

  useEffect(() => {
    setSocialDraft(socialLinks);
  }, [socialLinks]);

  const resolveValue = (value?: string | number | null) => {
    if (!value) return t('profileRowEmpty');
    return String(value);
  };

  const handleSocialSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSocialStatus('idle');
    setSocialMessage('');
    setIsSocialSaving(true);

    try {
      await onSaveSocialLinks(socialDraft);
      setSocialStatus('success');
      setSocialMessage(t('settingsSocialSuccess'));
    } catch (error) {
      const message = error instanceof Error ? error.message : t('errorSaveSocialLinks');
      setSocialStatus('error');
      setSocialMessage(message);
    } finally {
      setIsSocialSaving(false);
    }
  };

  const isTurkish = locale === 'tr';
  const subscriptionEndLabel = subscriptionInfo.expiresAt
    ? new Date(subscriptionInfo.expiresAt).toLocaleDateString(locale)
    : '';
  const subscriptionCycleLabel = subscriptionInfo.cycle === 'monthly'
    ? (isTurkish ? 'Aylık' : 'Monthly')
    : subscriptionInfo.cycle === 'yearly'
      ? (isTurkish ? 'Yıllık' : 'Yearly')
      : '';
  const subscriptionStatusLabel = subscriptionInfo.isActive
    ? (isTurkish
      ? `Premium aktif${subscriptionEndLabel ? ` • bitiş ${subscriptionEndLabel}` : ''}${subscriptionCycleLabel ? ` • ${subscriptionCycleLabel}` : ''}`
      : `Premium active${subscriptionEndLabel ? ` • ends ${subscriptionEndLabel}` : ''}${subscriptionCycleLabel ? ` • ${subscriptionCycleLabel}` : ''}`)
    : (isTurkish ? 'Aktif abonelik yok' : 'No active subscription');
  const isPremiumLocked = subscriptionInfo.isActive && selectedPlan === 'premium';

  const profileRows = useMemo(
    () => [
      { label: t('settingsProfileFullName'), value: authUser?.full_name },
      { label: t('settingsProfileUsername'), value: authUser?.username },
      { label: t('settingsProfileEmail'), value: authUser?.email },
      { label: t('settingsProfileUserId'), value: authUser?.or || authUser?.Id },
      { label: isTurkish ? 'Abonelik' : 'Subscription', value: subscriptionStatusLabel }
    ],
    [authUser, isTurkish, subscriptionStatusLabel, t]
  );
  const premiumPaymentRules = isTurkish
    ? [
      'Ödeme başarılı olunca Premium yetkileri aktif olur.',
      'Post karakter limiti 1000’e çıkar.',
      'Paylaşımlar daha geniş kitleye ulaşır (Premium boost).',
      'Doğrulama rozeti (kırmızı tik) ödeme sonrası aktif edilir.'
    ]
    : [
      'Premium benefits activate after payment success.',
      'Post character limit increases to 1000.',
      'Posts reach a wider audience (Premium boost).',
      'Red verification badge activates after payment.'
    ];
  const premiumFeatures = isTurkish
    ? [
      '1000 karaktere kadar paylaşım',
      'Premium boost ile daha fazla görünürlük',
      'Kırmızı doğrulama rozeti',
      'Öncelikli destek',
      'Aylık yenilenen Premium erişim'
    ]
    : [
      'Posts up to 1000 characters',
      'Premium boost for wider reach',
      'Red verified badge',
      'Priority support',
      'Monthly renewal, cancel anytime'
    ];

  // Main list items configuration - Subscription FIRST with premium styling
  const menuItems: { id: SectionId; title: string; desc: string; icon: React.FC<{ size?: number }>; premium?: boolean }[] = [
    { id: 'profile', title: t('settingsProfileTitle'), desc: t('settingsProfileDescription'), icon: UserRound },
    { id: 'social', title: t('settingsSocialTitle'), desc: t('settingsSocialDescription'), icon: Link2 },
    { id: 'security', title: t('settingsSecurityTitle'), desc: t('settingsSecurityDescription'), icon: ShieldCheck },
    { id: 'theme', title: t('settingsThemeButton'), desc: t('settingsThemeDescription'), icon: Palette },
    { id: 'language', title: t('settingsLanguageButton'), desc: t('settingsLanguageDescription'), icon: Globe },
  ];

  const handleBack = () => {
    if (activeSection) {
      setActiveSection(null);
    } else {
      onBack();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-base)] animate-[fadeIn_0.5s_ease-out]">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-[var(--border-color)] px-4 py-3 flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 -ml-2 rounded-full hover:bg-[var(--bg-hover)] transition-colors group"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
        </button>
        <div>
          <h1 className="text-lg font-bold tracking-tight">
            {activeSection === 'subscription'
              ? (isTurkish ? 'Abonelik' : 'Subscribe')
              : activeSection
                ? t(`settings${activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}Title` as any)
                : t('settingsTitle')}
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto py-2">

        {/* Main List View */}
        {!activeSection && (
          <div className="bg-[var(--bg-base)]">
            {menuItems.map((item) => (
              item.premium ? (
                // Premium Subscription Button with Sakura Flowers Around Border
                <div key={item.id} className="relative">
                  {/* Sakura flowers AROUND the button (outside) */}
                  <div className="absolute -top-3 left-8 text-2xl animate-pulse pointer-events-none z-20">🌸</div>
                  <div className="absolute -top-2 right-16 text-xl animate-pulse pointer-events-none z-20" style={{ animationDelay: '0.5s' }}>🌸</div>
                  <div className="absolute -bottom-2 left-20 text-lg animate-pulse pointer-events-none z-20" style={{ animationDelay: '1s' }}>🌸</div>
                  <div className="absolute -bottom-3 right-10 text-2xl animate-pulse pointer-events-none z-20" style={{ animationDelay: '0.3s' }}>🌸</div>
                  <div className="absolute top-1/2 -left-2 text-xl -translate-y-1/2 animate-pulse pointer-events-none z-20" style={{ animationDelay: '0.7s' }}>✿</div>
                  <div className="absolute top-1/2 -right-2 text-xl -translate-y-1/2 animate-pulse pointer-events-none z-20" style={{ animationDelay: '1.2s' }}>✿</div>

                  <button
                    onClick={() => setActiveSection(item.id)}
                    className="w-full group relative overflow-hidden p-5 text-left transition-all bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 dark:from-rose-950/40 dark:via-pink-950/30 dark:to-fuchsia-950/40 border-2 border-pink-200 dark:border-pink-800 rounded-2xl hover:from-rose-100 hover:via-pink-100 hover:to-fuchsia-100 dark:hover:from-rose-950/60 dark:hover:via-pink-950/50 dark:hover:to-fuchsia-950/60 shadow-lg shadow-pink-500/10 hover:shadow-xl hover:shadow-pink-500/20"
                  >
                    {/* Inner glow effects */}
                    <div className="absolute -right-8 -top-8 w-24 h-24 bg-gradient-to-br from-pink-300 to-rose-400 rounded-full opacity-15 blur-2xl"></div>
                    <div className="absolute left-4 -bottom-4 w-20 h-20 bg-gradient-to-br from-fuchsia-300 to-purple-400 rounded-full opacity-15 blur-xl"></div>

                    <div className="flex items-center gap-4 relative z-10">
                      {/* Icon - Crown/Sparkles style */}
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-pink-500/40">
                        <Sparkles size={24} className="text-white" />
                      </div>

                      <div className="flex-1">
                        <h3 className="text-base font-bold text-rose-900 dark:text-rose-100">{item.title}</h3>
                        <p className="text-sm text-rose-700/70 dark:text-rose-300/70">{item.desc}</p>
                      </div>

                      {/* Arrow */}
                      <div className="w-8 h-8 rounded-full bg-pink-200 dark:bg-pink-800 flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-sm">
                        <ChevronRight size={18} className="text-pink-700 dark:text-pink-200" />
                      </div>
                    </div>

                    {/* Premium badge */}
                    <div className="absolute top-2 right-2 px-2.5 py-1 bg-gradient-to-r from-pink-600 via-rose-500 to-fuchsia-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-full shadow-md">
                      Premium
                    </div>
                  </button>
                </div>
              ) : (
                // Normal Settings Button - Simple Style
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className="w-full group flex items-start gap-4 p-4 text-left settings-card"
                >
                  <div className="mt-0.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors">
                    <item.icon size={20} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{item.title}</h3>
                    <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">{item.desc}</p>
                  </div>
                  <div className="self-center text-[var(--text-tertiary)] group-hover:text-[var(--accent-primary)] transition-colors">
                    <ChevronRight size={16} />
                  </div>
                </button>
              )
            ))}

            {/* LOGOUT BUTTON - Mobile Optimized */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="w-full group flex items-start gap-4 p-4 text-left settings-card mt-4 border-t border-[var(--border-color)]"
              >
                <div className="mt-0.5 text-red-500 transition-colors">
                  <span className="sr-only">Logout</span>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-[15px] font-bold text-red-600">Logout</h3>
                  <p className="text-[13px] text-red-400 mt-0.5">Sign out of your account</p>
                </div>
                <div className="self-center text-red-300 group-hover:text-red-500 transition-colors">
                  <ChevronRight size={16} />
                </div>
              </button>
            )}
          </div>
        )}

        {/* Content Views */}
        {activeSection && (
          <div className="animate-[slideUp_0.2s_ease-out]">

            {/* Subscription Section - Clean White Classic Design */}
            {activeSection === 'subscription' && (
              <div style={{ minHeight: 'calc(100vh - 140px)', backgroundColor: '#ffffff', padding: '40px 24px' }}>
                <div style={{ maxWidth: '520px', margin: '0 auto' }}>

                  {/* Header */}
                  <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                      {isTurkish ? 'Planınızı Seçin' : 'Choose Your Plan'}
                    </h2>
                    <p style={{ fontSize: '0.95rem', color: '#6b7280', lineHeight: '1.5' }}>
                      {isTurkish ? 'Premium özelliklerle deneyiminizi yükseltin' : 'Unlock premium features and elevate your experience'}
                    </p>
                  </div>

                  {/* Plan Cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>

                    {/* Premium Plan */}
                    <button
                      onClick={() => setSelectedPlan('premium')}
                      style={{
                        width: '100%',
                        padding: '24px',
                        borderRadius: '12px',
                        border: selectedPlan === 'premium' ? '2px solid #2563eb' : '1px solid #e5e7eb',
                        backgroundColor: selectedPlan === 'premium' ? '#f8fafc' : '#ffffff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        position: 'relative'
                      }}
                    >
                      {selectedPlan === 'premium' && (
                        <div style={{
                          position: 'absolute',
                          top: '-10px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: '#2563eb',
                          color: '#ffffff',
                          fontSize: '10px',
                          fontWeight: '600',
                          padding: '3px 12px',
                          borderRadius: '12px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          {isTurkish ? 'Önerilen' : 'Recommended'}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            backgroundColor: selectedPlan === 'premium' ? '#2563eb' : '#f3f4f6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Star size={22} color={selectedPlan === 'premium' ? '#ffffff' : '#6b7280'} fill={selectedPlan === 'premium' ? '#ffffff' : 'none'} />
                          </div>
                          <div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '2px' }}>Premium</h3>
                            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{isTurkish ? 'Temel özellikler' : 'Essential features'}</p>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a1a1a' }}>$9.99</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>/{isTurkish ? 'ay' : 'mo'}</div>
                        </div>
                      </div>
                      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                          {isTurkish ? 'Premium avantajları' : 'Premium benefits'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          {premiumFeatures.map((feat, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Check size={10} color="#16a34a" strokeWidth={3} />
                              </div>
                              <span style={{ fontSize: '0.8rem', color: '#374151', fontWeight: '500' }}>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </button>

                    {/* Pro Plan */}
                    <button
                      onClick={() => setSelectedPlan('pro')}
                      style={{
                        width: '100%',
                        padding: '24px',
                        borderRadius: '12px',
                        border: selectedPlan === 'pro' ? '2px solid #2563eb' : '1px solid #e5e7eb',
                        backgroundColor: selectedPlan === 'pro' ? '#f8fafc' : '#ffffff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        position: 'relative'
                      }}
                    >
                      {selectedPlan === 'pro' && (
                        <div style={{
                          position: 'absolute',
                          top: '-10px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: '#2563eb',
                          color: '#ffffff',
                          fontSize: '10px',
                          fontWeight: '600',
                          padding: '3px 12px',
                          borderRadius: '12px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          {isTurkish ? 'Seçili' : 'Selected'}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            backgroundColor: selectedPlan === 'pro' ? '#2563eb' : '#f3f4f6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Crown size={22} color={selectedPlan === 'pro' ? '#ffffff' : '#6b7280'} fill={selectedPlan === 'pro' ? '#ffffff' : 'none'} />
                          </div>
                          <div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '2px' }}>Pro</h3>
                            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{isTurkish ? 'Maksimum ayrıcalık' : 'Maximum privileges'}</p>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a1a1a' }}>$15</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>/{isTurkish ? 'ay' : 'mo'}</div>
                        </div>
                      </div>
                      {selectedPlan === 'pro' && (
                        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          {[
                            isTurkish ? 'Premium dahil' : 'All Premium +',
                            isTurkish ? 'VIP rozet' : 'VIP badge',
                            isTurkish ? 'Erken erişim' : 'Early access',
                            isTurkish ? 'VIP kanal' : 'VIP channel'
                          ].map((feat, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Check size={10} color="#16a34a" strokeWidth={3} />
                              </div>
                              <span style={{ fontSize: '0.8rem', color: '#374151', fontWeight: '500' }}>{feat}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </button>
                  </div>

                  {/* Form */}
                  <div style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', border: '1px solid #e5e7eb', marginBottom: '20px' }}>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {isTurkish ? 'Kullanıcı Adı' : 'Username'}
                      </label>
                      <input
                        type="text"
                        value={subName}
                        onChange={(e) => setSubName(e.target.value)}
                        placeholder={isTurkish ? 'Kayıtlı kullanıcı adınız' : 'Your registered username'}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.95rem',
                          color: '#1a1a1a',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {isTurkish ? 'E-posta' : 'Email'}
                      </label>
                      <input
                        type="email"
                        value={subEmail}
                        onChange={(e) => setSubEmail(e.target.value)}
                        placeholder={isTurkish ? 'E-posta adresiniz' : 'Your email address'}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.95rem',
                          color: '#1a1a1a',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>

                  {/* Error Message */}
                  {verifyError && (
                    <div style={{ marginBottom: '16px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <AlertCircle size={16} color="#dc2626" />
                      <p style={{ fontSize: '0.875rem', color: '#dc2626', fontWeight: '500' }}>{verifyError}</p>
                    </div>
                  )}

                  {selectedPlan === 'premium' && (
                    <div style={{ marginBottom: '16px', padding: '12px 16px', backgroundColor: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '10px' }}>
                      <p style={{ fontSize: '0.8rem', fontWeight: '600', color: '#111827', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {isTurkish ? 'Ödeme Bilgilendirme' : 'Payment Rules'}
                      </p>
                      <ul style={{ margin: 0, paddingLeft: '18px', color: '#374151', fontSize: '0.85rem', lineHeight: '1.5' }}>
                        {premiumPaymentRules.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* CTA Button */}
                  <button
                    onClick={handleVerifyAndPay}
                    disabled={!isSubFormValid || isVerifying || isPremiumLocked}
                    style={{
                      width: '100%',
                      padding: '14px 24px',
                      backgroundColor: isSubFormValid && !isVerifying && !isPremiumLocked ? '#2563eb' : '#d1d5db',
                      color: isSubFormValid && !isVerifying && !isPremiumLocked ? '#ffffff' : '#9ca3af',
                      fontSize: '1rem',
                      fontWeight: '600',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: isSubFormValid && !isVerifying && !isPremiumLocked ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px'
                    }}
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        {isTurkish ? 'Doğrulanıyor...' : 'Verifying...'}
                      </>
                    ) : (
                      <>
                        <CreditCard size={18} />
                        {isTurkish ? 'Güvenli Ödemeye Geç' : 'Continue to Payment'}
                      </>
                    )}
                  </button>

                  {/* Trust Badges */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>
                      <ShieldCheck size={14} color="#6b7280" />
                      {isTurkish ? 'Güvenli' : 'Secure'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>
                      <Zap size={14} color="#6b7280" />
                      {isTurkish ? 'Anında' : 'Instant'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>
                      <CreditCard size={14} color="#6b7280" />
                      Crypto
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Provider Selection Modal - Clean White Design */}
            {showProviderSelection && (
              <div style={{
                position: 'fixed',
                inset: 0,
                zIndex: 200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                backgroundColor: 'rgba(0, 0, 0, 0.5)'
              }}>
                <div style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  maxWidth: '400px',
                  width: '100%',
                  overflow: 'hidden'
                }}>
                  {/* Modal Header */}
                  <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '4px' }}>
                        {isTurkish ? 'Ödeme Yöntemi' : 'Payment Method'}
                      </h3>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                        {selectedPlan === 'premium' ? 'Premium' : 'Pro'} • {selectedPlan === 'premium' ? '$9.99' : '$15'}/{isTurkish ? 'ay' : 'mo'}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setShowProviderSelection(false);
                        setVerifyError(null);
                      }}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1px solid #e5e7eb',
                        backgroundColor: '#ffffff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <X size={18} color="#6b7280" />
                    </button>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '20px 24px' }}>
                    {/* Error */}
                    {verifyError && (
                      <div style={{
                        marginBottom: '16px',
                        padding: '12px 16px',
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}>
                        <AlertCircle size={16} color="#dc2626" />
                        <p style={{ fontSize: '0.875rem', color: '#dc2626' }}>{verifyError}</p>
                      </div>
                    )}

                    {/* Provider Cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {/* NOWPayments Card */}
                      <button
                        onClick={() => handleProviderSelect('nowpayments')}
                        disabled={isCreatingBlockBeePayment}
                        style={{
                          width: '100%',
                          padding: '16px',
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                          backgroundColor: '#ffffff',
                          cursor: 'pointer',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px'
                        }}
                      >
                        <div style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '10px',
                          backgroundColor: '#2563eb',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <CreditCard size={24} color="#ffffff" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '2px' }}>NOWPayments</h4>
                          <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                            {isTurkish ? 'Kurulu kripto ödeme ağ geçidi' : 'Established crypto gateway'}
                          </p>
                        </div>
                        <ChevronRight size={20} color="#9ca3af" />
                      </button>

                      {/* BlockBee Card */}
                      <button
                        onClick={() => handleProviderSelect('blockbee')}
                        disabled={isCreatingBlockBeePayment}
                        style={{
                          width: '100%',
                          padding: '16px',
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                          backgroundColor: '#ffffff',
                          cursor: 'pointer',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          position: 'relative'
                        }}
                      >
                        {isCreatingBlockBeePayment && (
                          <div style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '12px'
                          }}>
                            <Loader2 size={24} className="animate-spin" color="#2563eb" />
                          </div>
                        )}
                        <div style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '10px',
                          backgroundColor: '#16a34a',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Zap size={24} color="#ffffff" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '2px' }}>BlockBee</h4>
                          <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                            {isTurkish ? '70+ kripto • Düşük ücret' : '70+ cryptos • Low fees'}
                          </p>
                        </div>
                        <ChevronRight size={20} color="#9ca3af" />
                      </button>
                    </div>

                    {/* Security Note */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      marginTop: '20px'
                    }}>
                      <ShieldCheck size={14} color="#16a34a" />
                      <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {isTurkish ? 'Şifreli ve güvenli ödemeler' : 'Encrypted & secure payments'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && (

              <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
                <div className={`relative rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden animate-[scaleIn_0.2s_ease-out] ${selectedPlan === 'premium'
                  ? 'bg-gradient-to-b from-violet-50 to-white dark:from-violet-950 dark:to-gray-950'
                  : 'bg-gradient-to-b from-blue-50 to-white dark:from-blue-950 dark:to-gray-950'
                  }`}>
                  {/* Modal Header */}
                  <div className={`sticky top-0 z-10 px-4 py-3 flex items-center justify-between border-b ${selectedPlan === 'premium' ? 'border-violet-200 dark:border-violet-800' : 'border-blue-200 dark:border-blue-800'
                    }`}>
                    <div>
                      <h3 className={`font-bold text-sm ${selectedPlan === 'premium' ? 'text-violet-700 dark:text-violet-300' : 'text-blue-700 dark:text-blue-300'}`}>
                        {selectedPlan === 'premium' ? 'Premium' : 'Pro'} - {selectedPlan === 'premium' ? '$9.99' : '$15'}
                      </h3>
                      <code className="text-[8px] font-mono text-[var(--text-tertiary)]">{paymentToken}</code>
                    </div>
                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        setPaymentToken(generatePaymentToken());
                        window.history.replaceState(null, '', `/settings/subscribe/${selectedPlan}/${generatePaymentToken()}`);
                      }}
                      className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Widget */}
                  <div className="overflow-auto max-h-[calc(90vh-56px)] flex justify-center py-2">
                    <iframe
                      src={`https://nowpayments.io/embeds/payment-widget?iid=${activeInvoiceId}`}
                      width="400"
                      height="680"
                      frameBorder="0"
                      scrolling="no"
                      style={{ overflowY: 'hidden', maxWidth: '100%' }}
                      title="Payment Widget"
                    >
                      {isTurkish ? 'Widget yüklenemiyor' : "Can't load widget"}
                    </iframe>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Section */}
            {activeSection === 'profile' && (
              <div className="px-4 py-2">
                <div className="flex flex-col items-center py-6 border-b border-[var(--border-color)]">
                  <div className="w-20 h-20 rounded-full bg-[var(--text-primary)] text-[var(--bg-base)] flex items-center justify-center text-3xl font-black mb-3">
                    {avatarLetters}
                  </div>
                  <h2 className="text-xl font-bold">@{authUser?.username}</h2>
                  <p className="text-[var(--text-secondary)]">{authUser?.full_name}</p>
                </div>

                <div className="mt-4">
                  {profileRows.map((row) => (
                    <div key={row.label} className="flex justify-between py-4 border-b border-[var(--border-color)] last:border-0">
                      <span className="text-[15px] font-medium text-[var(--text-primary)]">{row.label}</span>
                      <span className="text-[15px] text-[var(--text-secondary)]">{resolveValue(row.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Social Links Section */}
            {activeSection === 'social' && (
              <form onSubmit={handleSocialSubmit} className="px-4 pt-4">
                <div className="space-y-6">
                  <div>
                    {[
                      { key: 'instagramUrl', icon: Instagram, label: t('settingsSocialInstagramLabel'), placeholder: "username" },
                      { key: 'telegramUrl', icon: Send, label: t('settingsSocialTelegramLabel'), placeholder: "username" },
                      { key: 'whatsappUrl', icon: MessageCircle, label: t('settingsSocialWhatsappLabel'), placeholder: "number" },
                      { key: 'tiktokUrl', icon: Music2, label: t('settingsSocialTiktokLabel'), placeholder: "@username" }
                    ].map((field) => (
                      <div key={field.key} className="group py-3 border-b border-[var(--border-color)] last:border-0">
                        <label className="block text-[13px] font-bold text-[var(--text-secondary)] uppercase mb-1">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--text-tertiary)]"><field.icon size={16} /></span>
                          <input
                            type="text"
                            inputMode="url"
                            value={(socialDraft as any)[field.key]}
                            onChange={(e) => setSocialDraft(prev => ({ ...prev, [field.key]: e.target.value }))}
                            placeholder={field.placeholder}
                            className="w-full bg-transparent text-[17px] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-sm font-medium">
                      {socialStatus === 'success' && <span className="text-green-600 flex items-center gap-2"><Check size={16} /> {socialMessage}</span>}
                      {socialStatus === 'error' && <span className="text-red-600">{socialMessage}</span>}
                    </div>
                    <button
                      type="submit"
                      disabled={isSocialSaving || isSocialLinksLoading}
                      className="bg-[var(--text-primary)] text-[var(--bg-base)] px-6 py-2 rounded-full font-bold text-sm disabled:opacity-50 transition-transform active:scale-95"
                    >
                      {isSocialSaving ? 'Saving...' : t('settingsSocialSaveButton')}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Security Section - Provider Aware */}
            {activeSection === 'security' && (
              <div className="px-4 pt-6">
                {(() => {
                  const currentUser = auth.currentUser;
                  const providerId = currentUser?.providerData[0]?.providerId;
                  const isPasswordUser = providerId === 'password';
                  const isGoogleUser = providerId === 'google.com';
                  const isGithubUser = providerId === 'github.com';

                  if (isPasswordUser) {
                    return (
                      <div className="space-y-6">
                        <div className="bg-white dark:bg-[#1e1e1e] border border-[var(--border-color)] rounded-xl p-6">
                          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">
                            {t('settingsSecurityTitle')}
                          </h3>
                          <p className="text-[var(--text-secondary)] mb-6 text-sm">
                            {t('authForgotPasswordDesc')}
                          </p>

                          <button
                            onClick={async () => {
                              if (currentUser?.email) {
                                try {
                                  await sendPasswordResetEmail(auth, currentUser.email);
                                  alert(t('authResetEmailSent'));
                                } catch (error: any) {
                                  alert(error.message || t('authResetFailed'));
                                }
                              }
                            }}
                            className="w-full bg-[var(--comment-accent)] text-white font-bold py-3 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                          >
                            <Mail size={18} />
                            {t('settingsSecuritySaveButton')}
                          </button>
                        </div>
                      </div>
                    );
                  }

                  // Social Provider
                  return (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-800 flex items-center justify-center shrink-0">
                          {isGithubUser ? (
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-1">
                            {isGithubUser ? 'Managed by GitHub' : 'Managed by Google'}
                          </h3>
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            {isGithubUser
                              ? 'Your account security is managed by GitHub.'
                              : 'Your account security is managed by Google.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}


            {/* Theme Section - Classic List */}
            {activeSection === 'theme' && (
              <div className="bg-[var(--bg-base)]">
                {themeOptions.map((option) => {
                  const isActive = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => onThemeChange(option.id)}
                      className="w-full flex items-center justify-between p-4 hover:bg-[var(--bg-hover)] transition-colors text-left border-b border-[var(--border-color)] last:border-0 group"
                    >
                      <div>
                        <h3 className="text-[17px] font-bold text-[var(--text-primary)]">{t(option.labelKey)}</h3>
                        <p className="text-[15px] text-[var(--text-secondary)]">Select to apply mode</p>
                      </div>
                      {isActive && <Check size={20} className="text-[var(--accent-primary)]" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Language Section - Classic List */}
            {activeSection === 'language' && (
              <div className="bg-[var(--bg-base)]">
                {localeOptions.map((option) => {
                  const isActive = locale === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => onLocaleChange(option.id)}
                      className="w-full flex items-center justify-between p-4 hover:bg-[var(--bg-hover)] transition-colors text-left border-b border-[var(--border-color)] last:border-0"
                    >
                      <div>
                        <div className="text-[15px] font-bold text-[var(--text-primary)]">{t(option.labelKey)}</div>
                        <div className="text-[13px] text-[var(--text-secondary)]">{option.nativeLabel}</div>
                      </div>
                      {isActive && <Check size={20} className="text-[var(--accent-primary)]" />}
                    </button>
                  );
                })}
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
