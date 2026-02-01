import React from 'react';
import type { Locale } from '../i18n';

interface SponsoredCardProps {
    locale?: Locale;
}

const SponsoredCard: React.FC<SponsoredCardProps> = ({ locale = 'tr' }) => {
    // Translations based on the requested spec
    const translations = {
        tr: {
            title: "ÖZEL TEKLİFİ KEŞFET",
            subtitle: "Fırsatı kaçırma, hemen dokun!",
            button: "Siteye Git",
            sponsored: "Sponsorlu",
            promoted: "Tanıtım"
        },
        en: {
            title: "DISCOVER SPECIAL OFFER",
            subtitle: "Don't miss out, tap now!",
            button: "Visit Site",
            sponsored: "Sponsored",
            promoted: "Promoted"
        },
        ar: {
            title: "اكتشف العرض الخاص",
            subtitle: "لا تفوت الفرصة، اضغط الآن!",
            button: "زيارة الموقع",
            sponsored: "مُموّل",
            promoted: "ترويج"
        }
    };

    const t = translations[locale] || translations['tr'];
    const isRTL = locale === 'ar';

    return (
        <article
            className="post-card cursor-pointer group transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_25px_rgba(113,44,249,0.15)]"
            onClick={() => window.open('https://otieu.com/4/10487503', '_blank')}
            dir={isRTL ? 'rtl' : 'ltr'}
        >
            <div className="flex gap-4 relative z-10 px-4 w-full">
                {/* Avatar - Gold Star on Black */}
                <div className="shrink-0">
                    <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center border border-[#FFD700]/40 shadow-[0_0_10px_rgba(255,215,0,0.2)] overflow-hidden">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="#FFD700">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 w-full">
                    {/* Header */}
                    <div className="flex items-center gap-1 min-w-0 flex-1 mb-1">
                        <span className="font-bold text-[15px] truncate shrink-0">{t.sponsored}</span>
                        <span className="text-[#1d9bf0] shrink-0" title="Verified">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.97-.81-4.01s-2.62-1.27-4.01-.81c-.67-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.97-.2-4.01.81s-1.27 2.62-.81 4.01c-1.31.67-2.19 1.91-2.19 3.34s.88 2.67 2.19 3.34c-.46 1.39-.2 2.97.81 4.01s2.62 1.27 4.01.81c.67 1.31 1.91 2.19 3.34 2.19s2.67-.88 3.34-2.19c1.39.46 2.97.2 4.01-.81s1.27-2.62.81-4.01c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.35-6.2 6.76z" />
                            </svg>
                        </span>
                        <span className="text-[var(--text-secondary)] text-[15px] truncate shrink-0">@promo</span>
                        <span className="text-[var(--text-secondary)] text-[15px] shrink-0">·</span>
                        <span className="text-[var(--text-secondary)] text-[15px]">{t.promoted}</span>
                    </div>

                    {/* Rich Media Banner - Premium Glassmorphism Design */}
                    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-color)] group mt-1">
                        <div className="w-full aspect-[1.91/1] relative">
                            {/* Luxury Dark Gradient Background */}
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#050505] via-[#1a1a2e] to-[#0F0518] transition-transform duration-700 group-hover:scale-105">
                                {/* Mesh filters */}
                                <div className="absolute inset-0 opacity-50 mix-blend-overlay" style={{
                                    backgroundImage: 'radial-gradient(at 0% 0%, rgba(113, 44, 249, 0.3) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(29, 155, 240, 0.3) 0px, transparent 50%)'
                                }}></div>

                                {/* Noise Texture */}
                                <div className="absolute inset-0 opacity-[0.04]" style={{
                                    backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")'
                                }}></div>
                            </div>

                            {/* Centered CTA Text Overlay with Glass Effect */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-10">
                                <h2 className="text-white font-[900] text-xl md:text-2xl tracking-widest drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] uppercase transform transition-transform duration-300 group-hover:scale-105">
                                    {t.title}
                                </h2>
                                <p className="text-white/80 text-sm mt-3 font-medium tracking-wide">
                                    {t.subtitle}
                                </p>
                            </div>

                            {/* Bottom Button */}
                            <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-end items-end z-20">
                                <button className="bg-white text-black text-[13px] font-bold px-6 py-2.5 rounded-full hover:bg-gray-100 transition-all shadow-[0_4px_12px_rgba(0,0,0,0.3)] hover:shadow-[0_6px_16px_rgba(255,255,255,0.15)] flex items-center gap-2 transform active:scale-95">
                                    {t.button}
                                    {!isRTL && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>}
                                    {isRTL && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="rotate-180"><path d="M5 12h14M12 5l7 7-7 7" /></svg>}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Fake Action Bar */}
                    <div className="flex items-center gap-8 mt-3 opacity-60 pointer-events-none">
                        <div className="w-5 h-5 rounded-full border border-current opacity-20" />
                        <div className="w-5 h-5 rounded-full border border-current opacity-20" />
                        <div className="w-5 h-5 rounded-full border border-current opacity-20" />
                    </div>
                </div>
            </div>
            {/* Label */}
            <div className={`absolute top-2 text-[10px] font-bold text-[var(--text-tertiary)] bg-[var(--bg-muted)] px-2 py-0.5 rounded-full border border-[var(--border-soft)] ${isRTL ? 'left-4' : 'right-4'}`}>
                Ad
            </div>
        </article>
    );
};

export default SponsoredCard;
