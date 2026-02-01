import type { CreatePostPayload } from '../types';

const DEFAULT_TAG = 'POST';

const buildStoredPostContent = (payload: CreatePostPayload) => {
  const tag = payload.tag?.trim().toUpperCase() || DEFAULT_TAG;
  const title = payload.title.trim();
  const body = payload.content.trim();
  return `#${tag}\n${title}\n\n${body}`;
};

const parseStoredPostContent = (raw?: string | null, fallbackTitle = 'Untitled') => {
  const safe = (raw ?? '').trim();
  if (!safe) {
    return { tag: DEFAULT_TAG, title: fallbackTitle, body: '' };
  }

  const lines = safe.split('\n');
  const firstLine = lines[0]?.trim() ?? '';
  const looksTagged = firstLine.startsWith('#');

  if (looksTagged && lines.length >= 2) {
    const tag = firstLine.replace(/^#+/, '').trim() || DEFAULT_TAG;
    const title = lines[1]?.trim() || fallbackTitle;
    const body = lines.slice(2).join('\n').trim();
    return { tag: tag.toUpperCase(), title, body };
  }

  const title = firstLine || safe.slice(0, 60);
  const body = lines.slice(1).join('\n').trim() || safe;
  return { tag: DEFAULT_TAG, title, body };
};

export { buildStoredPostContent, parseStoredPostContent };
