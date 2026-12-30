export interface StudioUser {
  uid: string;
}

export const STUDIO_ADMIN_UID = 'brandas-studio-pin-admin';

export function isAuthorizedAdminUser(user: StudioUser | null): boolean {
  return Boolean(user && user.uid === STUDIO_ADMIN_UID);
}

export async function getStudioSession(): Promise<StudioUser | null> {
  const response = await fetch('/api/studio-auth', {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
  });
  if (!response.ok) return null;
  const payload = await response.json().catch(() => ({}));
  return payload.authenticated && payload.user?.uid === STUDIO_ADMIN_UID ? payload.user : null;
}

export async function signInWithStudioPin(pin: string): Promise<StudioUser> {
  const response = await fetch('/api/studio-auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.authenticated) {
    throw new Error(payload.error || 'Could not verify Studio PIN.');
  }
  return payload.user;
}

export async function signOutAdmin(): Promise<void> {
  await fetch('/api/studio-auth', { method: 'DELETE', credentials: 'same-origin' });
}
