import { useEffect, useRef, useState } from 'react';
import { Cloud, CloudOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { CLOUD_DIRTY, CLOUD_EVENT, CLOUD_KEY, CLOUD_META, storedKey, syncStudy, ticket, validKey } from './cloudStudy';
export default function CloudSettings({visible}:{visible:boolean}){
 const [link,setLink]=useState('');
 const [key,setKey]=useState(storedKey);
 const [input,setInput]=useState('');
 const [status,setStatus]=useState<'local'|'pending'|'syncing'|'ok'|'error'>(()=>storedKey()?'pending':'local');
 const [message,setMessage]=useState('');
 const [count,setCount]=useState(0);
 const running=useRef(false), again=useRef(false);
 const runRef=useRef<(k:string)=>Promise<void>>(async()=>{});
 async function run(k:string){
 if(!validKey(k))return;
 if(running.current){again.current=true;return;}
 running.current=true;setStatus('syncing');setMessage('');
 try{
 const result=await syncStudy(k);
 setKey(k);setInput('');setCount(result.count);setStatus(result.pending?'pending':'ok');
 if(result.pending)again.current=true;
 }catch(e){setStatus('error');setMessage(e instanceof Error?e.message:'Bulut bağlantısı kurulamadı. Yerel kayıtlar korundu.');}
 finally{running.current=false;if(again.current){again.current=false;void runRef.current(k);}}
 }
 useEffect(()=>{runRef.current=run;});
 useEffect(()=>{
 if(!key)return;
 let timer:ReturnType<typeof setTimeout>|undefined;
 const schedule=()=>{setStatus('pending');clearTimeout(timer);timer=setTimeout(()=>void runRef.current(key),700);};
 const refresh=()=>{if(document.visibilityState==='visible')void runRef.current(key);};
 const initial=setTimeout(refresh,0);
 const interval=setInterval(refresh,300_000);
 window.addEventListener(CLOUD_EVENT,schedule);
 window.addEventListener('online',refresh);
 window.addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',refresh);
 return()=>{clearTimeout(timer);clearTimeout(initial);clearInterval(interval);window.removeEventListener(CLOUD_EVENT,schedule);window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[key]);
 function disconnect(){
 if(running.current)return;
 if(!window.confirm('Bulut bağlantısı bu cihazdan kaldırılsın mı? Yerel sorular ve cevaplar kalır.'))return;
 try{localStorage.removeItem(CLOUD_KEY);localStorage.removeItem(CLOUD_META);localStorage.removeItem(CLOUD_DIRTY);setLink('');setKey('');setStatus('local');setMessage('');}catch{setMessage('Cihaz depolamasına erişilemedi.');}
 }
 if(!visible)return null;
 return <details className="sync"><summary aria-label="Eşitleme durumu">{status==='ok'?<Cloud size={20}/>:status==='syncing'||status==='pending'?<RefreshCw size={20}/>:<CloudOff size={20}/>}</summary><section className="cloud-card" aria-label="Bulut çalışma alanı">
 <div className="cloud-head"><span className="cloud-icon">{status==='ok'?<Cloud size={22}/>:<CloudOff size={22}/>}</span><div><strong>{status==='ok'?'Bulutla eşitlendi':status==='syncing'?'Buluta kaydediliyor…':status==='pending'?'Eşitleme bekliyor':status==='error'?'Bulut bağlantısı kurulamadı':'Bulut yedekleme kapalı'}</strong><p>{status==='ok'?`${count} çıkmış soru · Cevaplar ve günlük görevler eşitlendi.`:'Yerel çalışma kayıtların cihazda korunur.'}</p></div></div>
 {message&&<p role="status" className="cloud-message">{message}</p>}
 {!key?<details className="cloud-connect"><summary><ShieldCheck size={17}/> Yönetici erişimi</summary><p>Yeni cihaz için yetkili cihazından davet bağlantısı aç. Bu alan yalnız ilk kurulum içindir. Anahtarı paylaşma. Bu cihazdaki mevcut paket ve cevaplar buluta aktarılır; bulutta var olan cevaplar ilk aktarımda korunur.</p><form onSubmit={e=>{e.preventDefault();void run(input.trim());}}><label htmlFor="study-access">Erişim anahtarı</label><input id="study-access" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} value={input} onChange={e=>setInput(e.target.value)} placeholder="64 karakterli anahtar"/><button className="study-primary" disabled={!validKey(input.trim())||status==='syncing'}>Bağlan ve eşitle</button></form></details>:<div className="cloud-actions"><button className="study-secondary" disabled={status==='syncing'} onClick={()=>void run(key)}><RefreshCw size={16}/> Şimdi eşitle</button><button className="study-text-button" disabled={status==='syncing'} onClick={disconnect}>Bağlantıyı kaldır</button></div>}
 {key.length===64&&<><button className="study-secondary" onClick={async()=>{try{const code=await ticket();setLink(location.origin+'/#invite='+code)}catch{setMessage('Davet oluşturulamadı.')}}}>Cihaz daveti oluştur</button>{link&&<label>5 dakika · Tek kullanımlık · Özel paylaş<input readOnly value={link} onFocus={e=>e.target.select()}/></label>}</>}</section></details>;
}
