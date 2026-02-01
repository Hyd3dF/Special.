import React, { useState, useEffect, useRef } from 'react';
import type { CreatePostPayload, PostMedia } from '../types';
import type { Translate } from '../i18n';
import { PenTool, X, Hash, Type, Send, Layers, ChevronDown, ImagePlus, type LucideIcon } from 'lucide-react';
import { FIELD_LIMITS } from '../utils/security';

interface CategoryOption {
  slug: string;
  label: string;
  icon: LucideIcon;
}

interface CreatePostProps {
  onPost: (payload: CreatePostPayload) => Promise<void> | void;
  categories: CategoryOption[];
  defaultCategorySlug?: string;
  onCategoryChange?: (slug: string) => void;
  variant?: 'inline' | 'page';
  onCancel?: () => void;
  isSubmitting?: boolean;
  contentLimit?: number;
  t: Translate;
}

const CreatePost: React.FC<CreatePostProps> = ({
  onPost,
  categories,
  defaultCategorySlug,
  onCategoryChange,
  variant = 'inline',
  onCancel,
  isSubmitting = false,
  contentLimit: contentLimitProp,
  t
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('');
  const [categorySlug, setCategorySlug] = useState(defaultCategorySlug || '');
  const [isExpanded, setIsExpanded] = useState(variant === 'page');
  const [isSubmittingInternal, setIsSubmittingInternal] = useState(false);
  const [mediaItems, setMediaItems] = useState<PostMedia[]>([]);
  const categoryMenuRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const contentLimit = Math.max(1, Math.floor(contentLimitProp ?? FIELD_LIMITS.postBody));
  const contentLength = content.length;
  const remainingChars = contentLimit - contentLength;
  const isOverLimit = remainingChars < 0;
  const isNearLimit = contentLength >= Math.floor(contentLimit * 0.8);

  useEffect(() => {
    if (variant === 'page') {
      setIsExpanded(true);
    }
  }, [variant]);

  useEffect(() => {
    if (!categorySlug && defaultCategorySlug) {
      setCategorySlug(defaultCategorySlug);
    }
  }, [categorySlug, defaultCategorySlug]);

  useEffect(() => {
    // No longer needed for chips
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Çift tıklama koruması - hem prop hem de internal state kontrolü
    if (isSubmitting || isSubmittingInternal || !title.trim() || !content.trim() || !categorySlug.trim() || isOverLimit) return;

    setIsSubmittingInternal(true);

    try {
      await Promise.resolve(onPost({
        title,
        content,
        tag: tag || 'THOUGHT',
        categorySlug,
        media: mediaItems
      }));

      // Only clear if inline, otherwise the parent handles navigation
      if (variant === 'inline') {
        setTitle('');
        setContent('');
        setTag('');
        setCategorySlug(defaultCategorySlug || '');
        setIsExpanded(false);
        setMediaItems([]);
      }
    } finally {
      setIsSubmittingInternal(false);
    }
  };

  const isPage = variant === 'page';
  const activeCategory = categories.find((category) => category.slug === categorySlug);
  const ringSize = 34;
  const ringStroke = 3;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.min(1, contentLength / contentLimit);
  const ringOffset = ringCircumference * (1 - ringProgress);
  const ringColor = isOverLimit
    ? '#ef4444'
    : isNearLimit
      ? '#f59e0b'
      : 'var(--accent-primary)';

  const renderCharCounter = () => (
    <div className="flex items-center gap-2">
      {isOverLimit && (
        <span className="text-xs font-semibold text-red-500">
          {t('createCharLimitExceeded')}
        </span>
      )}
      <div className="relative" style={{ width: ringSize, height: ringSize }}>
        <svg width={ringSize} height={ringSize} className="block">
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={ringRadius}
            stroke="#e5e7eb"
            strokeWidth={ringStroke}
            fill="transparent"
          />
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={ringRadius}
            stroke={ringColor}
            strokeWidth={ringStroke}
            fill="transparent"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
          />
        </svg>
        {(isNearLimit || isOverLimit) && (
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-[var(--text-primary)]">
            {remainingChars}
          </span>
        )}
      </div>
      <span className="text-xs text-[var(--text-secondary)]">
        {contentLength}/{contentLimit}
      </span>
    </div>
  );

  const handleAddMedia = () => {
    fileInputRef.current?.click();
  };

  const handleMediaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const nextItems: PostMedia[] = files
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => ({
        url: URL.createObjectURL(file),
        name: file.name,
        type: file.type,
        size: file.size,
        file
      }));

    if (nextItems.length > 0) {
      setMediaItems((prev) => [...prev, ...nextItems]);
    }

    event.target.value = '';
  };

  const handleRemoveMedia = (index: number) => {
    setMediaItems((prev) => {
      const next = [...prev];
      const [removed] = next.splice(index, 1);
      if (removed?.url?.startsWith('blob:')) {
        URL.revokeObjectURL(removed.url);
      }
      return next;
    });
  };

  // Inline mode: initially show just the input trigger
  if (!isExpanded && !isPage) {
    return (
      <div className="w-full">
        <div
          className="w-full text-xl py-2 text-[var(--text-secondary)] cursor-text min-h-[50px]"
          onClick={() => setIsExpanded(true)}
        >
          {t('createContentPlaceholder') || "What's happening?"}
        </div>
        <div className="flex justify-between items-center pt-2 mt-2 border-t border-[var(--border-color)]">
          <div className="flex gap-2 text-[var(--text-secondary)]">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Type size={20} />
            </button>
          </div>
          <button className="bg-[#eff3f4] text-[#0f1419] px-5 py-2 rounded-full text-sm font-bold opacity-50 cursor-not-allowed">
            {t('createPostIt') || 'Post It'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full flex flex-col`}>
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        {/* Main Composition Area */}
        <div className="flex-1 flex flex-col gap-2">
          {/* Title - Clean & Simple */}
          <input
            type="text"
            placeholder={t('createTitlePlaceholder') || "Title (optional)"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-xl font-bold bg-transparent outline-none placeholder:text-[var(--text-secondary)] pb-2"
            autoFocus={isPage}
          />

          {/* Content */}
          <textarea
            placeholder={t('createContentPlaceholder') || "What's happening?"}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full flex-1 text-lg bg-transparent outline-none resize-none placeholder:text-[var(--text-secondary)] leading-relaxed min-h-[100px]"
            autoFocus={!isPage}
          />

          {/* Metadata Controls (Category & Tags) */}
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setCategorySlug(cat.slug)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all ${categorySlug === cat.slug
                    ? 'border-[var(--accent-primary)] text-white bg-[var(--accent-primary)]'
                    : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-gray-50 bg-transparent'}`}
                >
                  <cat.icon size={14} />
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-color)] bg-transparent text-xs font-bold w-fit">
              <Hash size={14} className="text-[var(--text-secondary)]" />
              <input
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder={t('createTagLabel') || 'TAG...'}
                className="bg-transparent outline-none w-24 placeholder:font-normal uppercase"
              />
            </div>
          </div>

          {/* Media Preview */}
          {mediaItems.length > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {mediaItems.map((item, index) => (
                <div key={`${item.url}-${index}`} className="relative rounded-2xl overflow-hidden border border-[var(--border-color)] bg-[var(--bg-elevated)]">
                  <img
                    src={item.url}
                    alt={item.name || 'Uploaded media'}
                    className="w-full h-full object-cover aspect-[4/3]"
                    loading="lazy"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(index)}
                    className="absolute top-2 right-2 bg-white/90 text-[#0f1419] rounded-full p-1 shadow-sm hover:bg-white transition-colors"
                    aria-label={t('removeMedia') || 'Remove'}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-3 border-t border-[var(--border-color)] mt-auto">
          <div className="flex gap-2 text-[var(--accent-primary)]">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleMediaChange}
            />
            <button
              type="button"
              onClick={handleAddMedia}
              className="p-2 hover:bg-blue-50 rounded-full transition-colors"
              aria-label={t('addPhoto') || 'Add photo'}
            >
              <ImagePlus size={20} />
            </button>
            <button type="button" className="p-2 hover:bg-blue-50 rounded-full transition-colors">
              <Type size={20} />
            </button>
          </div>
          <div className="flex items-center gap-4">
            {renderCharCounter()}
            <button
              type="submit"
              disabled={!content.trim() || !categorySlug.trim() || isSubmitting || isSubmittingInternal || isOverLimit}
              className="bg-[#0f1419] text-white px-6 py-2 rounded-full text-base font-bold disabled:opacity-50 transition-all hover:bg-[#272c30]"
            >
              {isSubmitting || isSubmittingInternal ? t('createPosting') : (t('createPostIt') || 'Post It')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
