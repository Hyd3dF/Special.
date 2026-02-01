export interface User {
  name: string;
  handle: string;
  avatarUrl: string;
  bio?: string;
  verified?: boolean;
}

export interface ProfileResult {
  id: string;
  userId: string;
  fullName: string;
  username: string;
  email: string;
  createdAt?: string;
}

export interface Post {
  id: string;
  recordId?: string;
  authorId?: string;
  authorUsername?: string;
  isPremium?: boolean;
  user: User;
  tag: string;
  categorySlug?: string;
  createdAt?: string;
  title: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked?: boolean;
  commentsCount?: number;
  media?: PostMedia[];
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow';
  user: User;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface CreatePostPayload {
  title: string;
  content: string;
  tag: string;
  categorySlug: string;
  media?: PostMedia[];
}

export interface PostMedia {
  url: string;
  name?: string;
  type?: string;
  size?: number;
  file?: File;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  user: User;
  text: string;
  createdAt: string;
  likesCount?: number;
  isLiked?: boolean;
  likeId?: string;
  replies?: CommentReply[];
  replyCount?: number;
}

export interface CommentLike {
  id: string;
  commentId: string;
  userId: string;
  username: string;
  createdAt: string;
}

export interface CommentReply {
  id: string;
  parentCommentId: string;
  postId: string;
  userId: string;
  username: string;
  user: User;
  text: string;
  createdAt: string;
}

export interface SocialLinks {
  instagramUrl: string;
  telegramUrl: string;
  whatsappUrl: string;
  tiktokUrl: string;
}

export interface RepostHighlight {
  id: string;
  postId: string;
  reposterId: string;
  reposterUsername?: string;
  targetUserId: string;
  targetUsername?: string;
  highlightDay?: string;
  createdAt?: string;
}
