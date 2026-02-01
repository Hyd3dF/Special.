/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NC_BASE_URL?: string;
  readonly VITE_NC_BASE_ID?: string;
  readonly VITE_NC_TABLE_ID?: string;
  readonly VITE_NC_TABLE_NAME?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_NC_POSTS_TABLE_ID?: string;
  readonly VITE_NC_POSTS_TABLE_NAME?: string;
  readonly VITE_NC_LIKES_TABLE_ID?: string;
  readonly VITE_NC_LIKES_TABLE_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
