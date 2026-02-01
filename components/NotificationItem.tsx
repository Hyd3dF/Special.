import React from 'react';
import type { Notification } from '../types';
import AvatarBadge from './AvatarBadge';

const NotificationItem: React.FC<{ item: Notification }> = ({ item }) => {
  // Extract initials for the AvatarBadge if we don't have them
  const letters = item.user.displayName ? item.user.displayName.substring(0, 2).toUpperCase() : item.user.handle.substring(0, 2).toUpperCase();

  return (
    <div className={`flex items-start gap-4 p-5 transition-colors border-b border-[var(--border-color)] ${!item.read ? 'bg-white' : 'bg-[#fcfcf9]'}`}>
      <div className="shrink-0">
        <div className="w-12 h-12 border border-[var(--border-color)] rounded-2xl overflow-hidden flex items-center justify-center">
          <AvatarBadge letters={letters} size="md" className="!w-full !h-full border-none" />
        </div>
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
          <span className="font-bold bg-[#0f1419] text-white px-2.5 py-0.5 rounded-full text-sm inline-flex items-center">
            @{item.user.handle.replace('@', '')}
          </span>
          <span className="text-[15px] text-[var(--text-primary)] leading-relaxed">
            {item.message}
          </span>
        </div>
        <p className="text-[12px] text-[var(--text-tertiary)] font-bold uppercase tracking-wide">
          {item.timestamp}
        </p>
      </div>

      <div className="shrink-0 pt-1">
        <div className={`w-3.5 h-3.5 border border-[#ff5a1f]/20 rounded-sm ${!item.read ? 'bg-[#ff5a1f]' : 'transparent'}`} />
      </div>
    </div>
  );
};

export default NotificationItem;
