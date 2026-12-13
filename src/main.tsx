import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';
import {openVault} from './vault'
import {storedKey,ticket} from './cloudStudy'
const root=ReactDOM.createRoot(document.getElementById('root')!)
async function start(){
 root.render(<p role="status">Çalışma alanın hazırlanıyor…</p>)
 await openVault()
 const code=new URLSearchParams(location.hash.slice(1)).get('invite')
 if(code){
 history.replaceState(null,'',location.pathname)
 if(!storedKey()&&/^[a-f0-9]{64}$/.test(code)){
 try{await ticket(code)}catch{window.alert('Davet kullanılamadı. Bağlantını kontrol et veya yeni davet iste.')}
 }
 }
 root.render(<React.StrictMode><App /></React.StrictMode>)
}
void start().catch(()=>root.render(<main className="panel">Arşiv açılamadı. Tarayıcı depolama iznini ve boş alanı kontrol et. Eski verileri silme. <button onClick={()=>location.reload()}>Yeniden dene</button></main>))

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js').catch(() => { /* Settings reports registration failures. */ });
}
