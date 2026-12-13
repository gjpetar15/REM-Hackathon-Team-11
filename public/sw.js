/*
 * REM INVEST service worker: shows web push notifications (task 18) and
 * opens the right page when one is clicked. Payloads come from
 * NotificationChannels\WebPush\WebPushMessage (title, body, icon, data.url).
 */
self.addEventListener('push', (event) => {
    let payload = {};

    try {
        payload = event.data ? event.data.json() : {};
    } catch {
        payload = { body: event.data ? event.data.text() : '' };
    }

    event.waitUntil(
        self.registration.showNotification(payload.title || 'REM INVEST', {
            body: payload.body || '',
            icon: payload.icon || '/apple-touch-icon.png',
            badge: '/favicon.svg',
            data: payload.data || {},
        }),
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const target = new URL(
        (event.notification.data && event.notification.data.url) ||
            '/dashboard',
        self.location.origin,
    ).href;

    event.waitUntil(
        self.clients
            .matchAll({ type: 'window', includeUncontrolled: true })
            .then((windows) => {
                for (const client of windows) {
                    if (client.url === target && 'focus' in client) {
                        return client.focus();
                    }
                }

                return self.clients.openWindow(target);
            }),
    );
});
