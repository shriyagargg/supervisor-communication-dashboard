import { useState } from 'react';
import { NotificationDashboard, NOTIFICATIONS, NotificationRecord } from './components/notification-dashboard';
import { NotificationDetails } from './components/notification-details';
import { ComposePage } from './components/compose-page';
import { Toaster } from './components/ui/sonner';

type View = 'dashboard' | 'details' | 'compose';

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [additionalDraftsSaved, setAdditionalDraftsSaved] = useState(0);
  const [composeNotification, setComposeNotification] = useState<NotificationRecord | null>(null);
  const [composeMode, setComposeMode] = useState<'new' | 'edit' | 'duplicate'>('new');

  const navigateTo = (v: View, id?: string) => {
    setView(v);
    if (id !== undefined) setSelectedId(id);
  };

  const openCompose = (notification?: NotificationRecord | null, mode: 'new' | 'edit' | 'duplicate' = 'new') => {
    setComposeNotification(notification ?? null);
    setComposeMode(mode);
    navigateTo('compose');
  };

  const handleSelectNotification = (id: string) => {
    const notification = NOTIFICATIONS.find((item) => item.id === id);
    if (notification?.status === 'Draft' || notification?.status === 'Scheduled') {
      openCompose(notification, 'edit');
      return;
    }
    navigateTo('details', id);
  };

  if (view === 'compose') {
    return (
      <ComposePage
        onBack={() => navigateTo('dashboard')}
        onDraftSaved={() => setAdditionalDraftsSaved((count) => count + 1)}
        initialNotification={composeNotification}
        mode={composeMode}
      />
    );
  }

  if (view === 'details' && selectedId) {
    return (
      <NotificationDetails
        notificationId={selectedId}
        onBack={() => navigateTo('dashboard')}
        onDuplicate={() => openCompose(NOTIFICATIONS.find((item) => item.id === selectedId) ?? null, 'duplicate')}
      />
    );
  }

  return (
    <>
      <NotificationDashboard
        onNewNotification={() => openCompose(null, 'new')}
        onSelectNotification={handleSelectNotification}
        additionalDraftsSaved={additionalDraftsSaved}
      />
      <Toaster />
    </>
  );
}
