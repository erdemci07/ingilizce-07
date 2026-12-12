import { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { DEVICE_KEY, PushApiError, decodeVapid, ensureSecret, isIOS, isStandalone, registration, request, storedSecret, supported, validCode } from './push';

export default function PushSettings() {
  const [code,setCode] = useState('');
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
        if (!cancelled) setActive(true);
      } catch { /* A failed status check never claims a connected device. */ }
    })();
    return () => { cancelled = true; };
  },[available]);
  async function run(action: 'subscribe'|'test'|'unsubscribe') {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      if (action === 'subscribe') {
        const pairingCode = code.trim().toLowerCase();
        if (!validCode(pairingCode)) throw new Error('64 karakterlik cihaz eşleştirme kodunu gir.');
        // Permission request must originate from the user's click, especially on iOS.
        if (await Notification.requestPermission() !== 'granted') throw new Error('Bildirim izni verilmedi. Cihaz ayarlarını kontrol et.');
        const secret = ensureSecret();
        const reg = await registration();
        const {vapidPublicKey} = await request();
        if (!vapidPublicKey) throw new Error('Bildirim anahtarı alınamadı.');
        const sub = await reg.pushManager.getSubscription() ?? await reg.pushManager.subscribe({
          userVisibleOnly:true, applicationServerKey:decodeVapid(vapidPublicKey),
        });
        await request({action:'subscribe',deviceSecret:secret,pairingCode,subscription:sub.toJSON()});
        setCode(''); setActive(true); setMessage('Cihaz eşleştirildi. Deneme bildirimi gönderebilirsin.');
      } else {
        const secret = storedSecret();
        if (!secret) throw new Error('Önce cihazı eşleştir.');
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
      <span><strong>Çalışma hatırlatmaları</strong><small>{active?'Cihaz bağlı · Her gün 19.00':'Günlük bildirimleri ayarla'}</small></span>
      <span className="push-right">{expanded?'−':'+'}</span>
    </button>
    {expanded&&<div className="push-content">
      {iosInstall?<p>iPhone veya iPad’de Safari → Paylaş → Ana Ekrana Ekle. Uygulamayı ana ekrandan aç ve buradan bildirimleri etkinleştir. iOS 16.4 veya üzeri gerekir.</p>:
      !available?<p>Bu tarayıcı Web Push desteklemiyor. Android’de Chrome, iOS’ta ana ekrana eklenmiş Safari uygulamasını kullan.</p>:
      active?<><p>Her gün Türkiye saatiyle 19.00’da bir çalışma hatırlatması. Telefonun bildirim ayarları teslimatı etkileyebilir.</p><div className="push-actions"><button disabled={busy} onClick={()=>void run('test')}>Deneme gönder</button><button disabled={busy} onClick={()=>void run('unsubscribe')}>Bildirimleri kapat</button></div></>:
      <><p>Yalnızca eşleştirilen tek cihaz bildirim alır. Yeni bir cihaz bağlamak öncekinin yerine geçer. Öğrenme verilerin cihazında kalır.</p><label htmlFor="pairing-code">Cihaz eşleştirme kodu</label><input id="pairing-code" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={64} value={code} onChange={e=>setCode(e.target.value)} placeholder="Yöneticiden aldığın kod"/><div className="push-actions"><button disabled={busy||!code.trim()} onClick={()=>void run('subscribe')}>Bildirimleri etkinleştir</button>{storedSecret()&&<button disabled={busy} onClick={()=>void run('unsubscribe')}>Bağlantıyı kaldır</button>}</div></>}
      <p role="status" aria-live="polite">{busy?'İşlem sürüyor…':message}</p>
    </div>}
  </section>;
}
