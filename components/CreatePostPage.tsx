import React from 'react';
import type { Translate } from '../i18n';
import type { CreatePostPayload } from '../types';
import CreatePost from './CreatePost';
import { X } from 'lucide-react';

type CreatePostPageProps = {
  t: Translate;
  postCategories: Array<{ slug: string; icon: React.ElementType; label: string }>;
  onPost: (payload: CreatePostPayload) => Promise<void> | void;
  isSubmitting: boolean;
  onCancel: () => void;
  contentLimit: number;
  defaultCategorySlug: string;
  onCategoryChange: (slug: string) => void;
};

const CreatePostPage: React.FC<CreatePostPageProps> = ({
  t,
  postCategories,
  onPost,
  isSubmitting,
  onCancel,
  contentLimit,
  defaultCategorySlug,
  onCategoryChange
}) => (
  <div
    className="fixed inset-0 z-[1000] bg-transparent flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]"
    onClick={onCancel}
  >
    <div
      className="w-full max-w-2xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] max-h-[85vh] flex flex-col relative animate-[scaleIn_0.2s_ease-out] overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-elevated)] sticky top-0 z-10">
        <button onClick={onCancel} className="btn-ghost p-2 rounded-full hover:bg-[var(--bg-hover)] transition-colors">
          <X size={20} />
        </button>
        <span className="font-bold text-xs text-[var(--text-secondary)] hidden md:block uppercase tracking-[0.2em] opacity-50">Drafts</span>
      </div>
      <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
        <CreatePost
          variant="page"
          categories={postCategories}
          onPost={onPost}
          isSubmitting={isSubmitting}
          onCancel={onCancel}
          t={t}
          contentLimit={contentLimit}
          defaultCategorySlug={defaultCategorySlug}
          onCategoryChange={onCategoryChange}
        />
      </div>
    </div>
  </div>
);

export default CreatePostPage;
