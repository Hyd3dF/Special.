import React from 'react';
import type { Notification } from '../types';
import type { Translate } from '../i18n';
import NotificationItem from './NotificationItem';

type NotificationsPageProps = {
  t: Translate;
  notifications: Notification[];
};

const NotificationsPage: React.FC<NotificationsPageProps> = ({ t, notifications }) => (
  <div className="flex flex-col bg-white min-h-screen">
    <div className="stream-header !mb-0 border-none sticky top-0 z-30 bg-[#fcfcf9]/95 backdrop-blur-md px-6 py-8 flex flex-col items-start gap-1">
      <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#8a8a83]">Signals</p>
      <h2 className="text-[38px] font-serif text-[#0f1419] leading-tight">Activity</h2>
    </div>

    <div className="flex flex-col divide-y divide-gray-50">
      {notifications.map((note) => (
        <NotificationItem key={note.id} item={note} />
      ))}
      {notifications.length === 0 && (
        <div className="p-12 text-center text-[var(--text-secondary)] font-medium">
          {t('notificationsEmpty')}
        </div>
      )}
    </div>
  </div>
);

export default NotificationsPage;
