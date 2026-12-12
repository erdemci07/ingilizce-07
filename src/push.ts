export const API = 'https://us-central1-zumrenet-657e1.cloudfunctions.net/ingilizcePushApi';
export const DEVICE_KEY = 'english-push-device-v1';
export const validDeviceSecret = (value: string) => /^[a-f0-9]{64}$/.test(value);
export function decodeVapid(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  const bytes = Uint8Array.from(raw, char => char.charCodeAt(0));
  if (bytes.length !== 65 || bytes[0] !== 4) throw new Error('Bildirim anahtarı geçersiz.');
  return bytes;
}
export function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
export function supported() {
  return window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}
export function storedSecret() {
  try { const s = localStorage.getItem(DEVICE_KEY); return s && validDeviceSecret(s) ? s : null; }
  catch { return null; }
}
export function ensureSecret() {
  const previous = storedSecret();
  if (previous) return previous;
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
  localStorage.setItem(DEVICE_KEY, secret);
  return secret;
}
export async function registration() {
  await navigator.serviceWorker.register('/sw.js');
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([navigator.serviceWorker.ready, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Bildirim servisi hazır değil. Sayfayı yenile.')), 12000);
    })]);
  } finally { clearTimeout(timer); }
}
export class PushApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export async function request(body?: Record<string, unknown>) {
  const response = await fetch(API, {
    method: body ? 'POST' : 'GET',
    ...(body ? {headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {}),
    cache:'no-store', signal:AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new PushApiError(typeof data.error === 'string' ? data.error : 'Bildirim sunucusu şu anda erişilemiyor.', response.status);
  return data as {ok?: boolean; vapidPublicKey?: string};
}
