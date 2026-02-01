import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { SiteRulesContent } from '../siteRulesText';
import type { Translate, Locale } from '../i18n';
import {
  Globe,
  ChevronLeft,
  ChevronRight,
  Hash,
  ShieldCheck,
  Scale,
  Database,
  Lock,
  Server,
  FileText,
  Cookie,
  Link,
  Copyright,
  Ban,
  Bell
} from 'lucide-react';

// Icon mapping
const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  database: Database,
  server: Server,
  shield: ShieldCheck,
  lock: Lock,
  scale: Scale,
  hash: Hash,
  filetext: FileText,
  cookie: Cookie,
  link: Link,
  copyright: Copyright,
  ban: Ban,
  bell: Bell
};

type RulesPageProps = {
  onBack: () => void;
  content: SiteRulesContent;
  t: Translate;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
};

const RulesPage: React.FC<RulesPageProps> = ({
  onBack,
  content,
  t,
  locale,
  onLocaleChange
}) => {
  // Language options for toggle
  const languages: { code: Locale; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'tr', label: 'TR' },
    { code: 'ar', label: 'AR' }
  ];
  const location = useLocation();
  const navigate = useNavigate();
  const activeSlug = location.pathname.startsWith('/rules/')
    ? location.pathname.split('/rules/')[1]
    : null;

  const activeSection = useMemo(() => {
    if (!activeSlug) return null;
    return content.sections.find(s => s.id === activeSlug);
  }, [activeSlug, content]);

  const handleRuleClick = (slug: string) => {
    navigate(`/rules/${slug}`);
  };

  const handleBackToMain = () => {
    navigate('/rules');
  };

  // Check if section was recently updated (within last 30 days)
  const isRecentlyUpdated = (dateStr: string) => {
    const sectionDate = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - sectionDate.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  };

  // Get icon component for section
  const getIcon = (iconKey: string) => {
    return iconMap[iconKey] || FileText;
  };

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/95 dark:bg-black/95 backdrop-blur-sm border-b border-[var(--border-color)] px-4 py-3 flex items-center gap-4">
        <button
          onClick={activeSection ? handleBackToMain : onBack}
          className="p-2 -ml-2 rounded-full hover:bg-[var(--bg-hover)] transition-colors group"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold tracking-tight uppercase">
            {t('rulesTitle')}
          </h1>
          {activeSection && (
            <p className="text-xs text-[var(--text-secondary)] font-medium truncate max-w-[200px]">
              {activeSection.title}
            </p>
          )}
        </div>

        {/* Language Toggle */}
        <div className="flex items-center gap-1 bg-[var(--bg-hover)] rounded-full p-1">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => onLocaleChange(lang.code)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${locale === lang.code
                  ? 'bg-[var(--text-primary)] text-[var(--bg-base)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                }`}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {/* Version badge in header */}
        {!activeSection && (
          <span className="text-[10px] font-bold text-[var(--text-tertiary)] bg-[var(--bg-hover)] px-2 py-1 rounded-full uppercase">
            {content.version}
          </span>
        )}
      </div>

      <div className="max-w-2xl mx-auto py-4">

        {/* Main List View */}
        {!activeSection && (
          <div className="px-4">
            {/* Intro Card */}
            <div className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-[var(--bg-hover)]/40 to-[var(--bg-hover)]/20 border border-[var(--border-color)]">
              <p className="text-[var(--text-secondary)] text-[15px] leading-relaxed font-medium">
                {content.intro}
              </p>
            </div>

            {/* Rules Grid */}
            <div className="space-y-3">
              {content.sections.map((section) => {
                const Icon = getIcon(section.icon);
                const isNew = isRecentlyUpdated(section.lastUpdated);
                return (
                  <button
                    key={section.id}
                    onClick={() => handleRuleClick(section.id)}
                    className="w-full group bg-[var(--bg-base)] border border-[var(--border-color)] rounded-xl p-4 md:p-5 flex items-start gap-4 hover:border-[var(--text-tertiary)] hover:shadow-md hover:shadow-black/5 transition-all duration-200 text-left"
                  >
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-xl bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-primary)] group-hover:scale-105 group-hover:bg-[var(--accent-primary)]/10 transition-all shrink-0">
                      <Icon size={18} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-[15px] md:text-[16px] font-bold text-[var(--text-primary)] leading-tight truncate">
                          {section.title}
                        </h3>
                        {/* New/Updated badge */}
                        {isNew && (
                          <span className="shrink-0 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            Updated
                          </span>
                        )}
                      </div>
                      {/* Short description */}
                      <p className="text-[13px] text-[var(--text-secondary)] leading-snug line-clamp-2">
                        {section.description}
                      </p>
                    </div>

                    {/* Arrow */}
                    <div className="self-center text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all shrink-0">
                      <ChevronRight size={18} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer with version info */}
            <div className="mt-12 pt-6 border-t border-[var(--border-color)] pb-8">
              <div className="flex flex-col items-center gap-2">
                <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-widest font-bold">
                  Oroya Protocols {content.version}
                </p>
                <p className="text-[11px] text-[var(--text-tertiary)]">
                  Last updated: {new Date(content.lastUpdated).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Detail View */}
        {activeSection && (
          <div className="px-5">
            {/* Section Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                {(() => {
                  const Icon = getIcon(activeSection.icon);
                  return (
                    <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)]/10 flex items-center justify-center text-[var(--accent-primary)]">
                      <Icon size={22} />
                    </div>
                  );
                })()}
                <div className="flex-1">
                  <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] leading-tight">
                    {activeSection.title}
                  </h2>
                  <p className="text-xs text-[var(--text-tertiary)] mt-1">
                    Last updated: {new Date(activeSection.lastUpdated).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
              {/* Description callout */}
              <div className="p-4 rounded-xl bg-[var(--bg-hover)]/50 border border-[var(--border-color)]">
                <p className="text-[14px] text-[var(--text-secondary)] font-medium">
                  {activeSection.description}
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-5 text-[15px] md:text-[16px] leading-relaxed text-[var(--text-secondary)]">
              {activeSection.paragraphs.map((para, i) => (
                <p key={i}>
                  {para}
                </p>
              ))}

              {activeSection.bullets && (
                <ul className="mt-6 space-y-3 border-l-2 border-[var(--accent-primary)]/30 pl-5 py-2">
                  {activeSection.bullets.map((bullet, i) => (
                    <li key={i} className="font-medium text-[var(--text-primary)] flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0 mt-2" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-[var(--border-color)] flex justify-between items-center">
              <span className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-wide">
                End of Section
              </span>
              <button
                onClick={handleBackToMain}
                className="text-sm font-bold text-[var(--accent-primary)] hover:underline flex items-center gap-1"
              >
                <ChevronLeft size={14} />
                {t('actionsBack')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RulesPage;
