import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { DEVICE_KEY, PushApiError, decodeVapid, ensureSecret, isIOS, isStandalone, registration, request, storedSecret, supported } from './push';

export default function PushSettings() {
  const actionStarted = useRef(false);
  const [active,setActive] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [expanded,setExpanded] = useState(false);
  const iosInstall = isIOS() && !isStandalone();
  const available = supported() && !iosInstall;
  useEffect(() => {
    if (!available) return;
    const secret = storedSecret();
    if (!secret) return;
    let cancelled = false;
    void (async () => {
      try {
        const reg = await registration();
        const sub = await reg.pushManager.getSubscription();
        if (!sub || Notification.permission !== 'granted') return;
        await request({action:'status',deviceSecret:secret});
        if (!cancelled && !actionStarted.current) setActive(true);
      } catch { /* A failed status check never claims a connected device. */ }
    })();
    return () => { cancelled = true; };
  },[available]);
  async function run(action: 'subscribe'|'test'|'unsubscribe') {
    if (busy) return;
    actionStarted.current = true;
    setBusy(true); setMessage('');
    try {
      if (action === 'subscribe') {
        // Permission request must originate from the user's click, especially on iOS.
        if (await Notification.requestPermission() !== 'granted') throw new Error('Bildirim izni verilmedi. Cihaz ayarlarını kontrol et.');
        const hadSecret = Boolean(storedSecret());
        const secret = ensureSecret();
        const reg = await registration();
        const {vapidPublicKey} = await request();
        if (!vapidPublicKey) throw new Error('Bildirim anahtarı alınamadı.');
        let existing = await reg.pushManager.getSubscription();
        if (existing && !hadSecret) { await existing.unsubscribe(); existing = null; }
        const sub = existing ?? await reg.pushManager.subscribe({
          userVisibleOnly:true, applicationServerKey:decodeVapid(vapidPublicKey),
        });
        await request({action:'subscribe',deviceSecret:secret,subscription:sub.toJSON()});
        window.dispatchEvent(new Event('english-study-local-change')); window.dispatchEvent(new Event('english-push-subscription-change')); setActive(true); setMessage('Bildirimler etkinleştirildi. Deneme bildirimi gönderebilirsin.');
      } else {
        const secret = storedSecret();
        if (!secret) throw new Error('Önce bildirimleri etkinleştir.');
        if (action === 'test') {
          await request({action,deviceSecret:secret});
          setMessage('Bildirim sağlayıcısı denemeyi kabul etti. Cihazındaki bildirimi kontrol et.');
        } else {
          try { await request({action,deviceSecret:secret}); }
          catch (e) { if (!(e instanceof PushApiError && e.status === 403)) throw e; }
          const reg = await registration();
          const sub = await reg.pushManager.getSubscription();
          if (sub) await sub.unsubscribe();
          localStorage.removeItem(DEVICE_KEY);
          window.dispatchEvent(new Event('english-push-subscription-change'));
          setActive(false); setMessage('Bildirimler kapatıldı.');
        }
      }
    } catch(e) {
      if (e instanceof PushApiError && e.status === 403 && action !== 'subscribe') setActive(false);
      setMessage(e instanceof Error ? e.message : 'İşlem tamamlanamadı. Tekrar dene.');
    } finally { setBusy(false); }
  }
  return <section className="push-panel">
    <button className="push-heading" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>
      <span className="task-icon">{active?<Bell size={21}/>:<BellOff size={21}/>}</span>
      <span><strong>Çalışma hatırlatmaları</strong><small>{active?'Cihaz bağlı':'Günlük bildirimleri ayarla'}</small></span>
      <span className="push-right">{expanded?'−':'+'}</span>
    </button>
    {expanded&&<div className="push-content">
      {iosInstall?<p>iPhone veya iPad’de Safari → Paylaş → Ana Ekrana Ekle. Uygulamayı ana ekrandan aç ve buradan bildirimleri etkinleştir. iOS 16.4 veya üzeri gerekir.</p>:
      !available?<p>Bu tarayıcı Web Push desteklemiyor. Android’de Chrome, iOS’ta ana ekrana eklenmiş Safari uygulamasını kullan.</p>:
      active?<><p>Günlük planına göre hatırlatmalar etkin. Hatırlatma saatini hedefler bölümünden ayarlayabilirsin. Telefonun bildirim ayarları teslimatı etkileyebilir.</p><div className="push-actions"><button disabled={busy} onClick={()=>void run('test')}>Deneme gönder</button><button disabled={busy} onClick={()=>void run('unsubscribe')}>Bildirimleri kapat</button></div></>:
      <><p>Türkiye saatine göre günde en çok bir kişisel çalışma hatırlatması al. Bunun için yalnızca günlük çalışma özeti cihazına bağlı olarak kaydedilir.</p><div className="push-actions"><button disabled={busy} onClick={()=>void run('subscribe')}>Bildirimleri etkinleştir</button>{storedSecret()&&<button disabled={busy} onClick={()=>void run('unsubscribe')}>Bildirimleri kapat</button>}</div></>}
      <p role="status" aria-live="polite">{busy?'İşlem sürüyor…':message}</p>
    </div>}
  </section>;
}
