/**
 * Browser side of web push (task 18): register public/sw.js, ask for
 * permission and subscribe with the server's VAPID public key. The server
 * stores the subscription (NotificationsController::subscribe).
 */

const WORKER_URL = '/sw.js';

export function pushSupported(): boolean {
    return (
        typeof window !== 'undefined' &&
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window
    );
}

export function pushPermission(): NotificationPermission | 'unsupported' {
    return pushSupported() ? Notification.permission : 'unsupported';
}

function keyToBytes(base64: string): Uint8Array<ArrayBuffer> {
    const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4))
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const raw = window.atob(padded);
    const bytes = new Uint8Array(new ArrayBuffer(raw.length));

    for (let index = 0; index < raw.length; index++) {
        bytes[index] = raw.charCodeAt(index);
    }

    return bytes;
}

export async function currentPushSubscription(): Promise<PushSubscription | null> {
    if (!pushSupported()) {
        return null;
    }

    const registration =
        await navigator.serviceWorker.getRegistration(WORKER_URL);

    return registration ? registration.pushManager.getSubscription() : null;
}

/**
 * Ask for permission and subscribe this browser. Resolves with what the
 * server needs, or null when the investor said no.
 */
export async function subscribeToPush(publicKey: string): Promise<{
    endpoint: string;
    keys: { p256dh: string; auth: string };
} | null> {
    if (
        !pushSupported() ||
        (await Notification.requestPermission()) !== 'granted'
    ) {
        return null;
    }

    const registration = await navigator.serviceWorker.register(WORKER_URL);
    await navigator.serviceWorker.ready;

    const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: keyToBytes(publicKey),
        }));
    const json = subscription.toJSON();

    if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) {
        return null;
    }

    return {
        endpoint: json.endpoint,
        keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
    };
}

/** Unsubscribe this browser; resolves with the endpoint to forget, if any. */
export async function unsubscribeFromPush(): Promise<string | null> {
    const subscription = await currentPushSubscription();

    if (!subscription) {
        return null;
    }

    const { endpoint } = subscription;
    await subscription.unsubscribe();

    return endpoint;
}
