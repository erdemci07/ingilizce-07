import {useEffect,useRef} from 'react'
import {request,storedSecret} from './push'
import type {Plan} from './coach'

// Only the notification summary leaves the device, never its answer history.
// Coalesce changes, serialize requests and retry on reconnect/foreground.
export function useReminderSync(summary:Plan['summary']|undefined){
 const payload=summary?JSON.stringify(summary):''
 const sent=useRef('')
 const busy=useRef(false)
 useEffect(()=>{
  if(!payload)return
  let timer:ReturnType<typeof setTimeout>|undefined
  let stopped=false
  const sync=async()=>{
   if(stopped||busy.current||!navigator.onLine||typeof Notification==='undefined'||Notification.permission!=='granted')return
   const secret=storedSecret()
   if(!secret){sent.current='';return}
   const fingerprint=secret+payload
   if(sent.current===fingerprint)return
   busy.current=true
   try{
    await request({action:'summary',deviceSecret:secret,summary:JSON.parse(payload)})
    sent.current=fingerprint
   }catch{/* Keep learning local; retry without interrupting the student. */}
   finally{busy.current=false}
  }
  const queue=()=>{
   clearTimeout(timer)
   timer=setTimeout(()=>void sync(),1000)
  }
  const subscriptionChanged=()=>{sent.current='';queue()}
  queue()
  const interval=setInterval(queue,30000)
  window.addEventListener('online',queue)
  window.addEventListener('focus',queue)
  window.addEventListener('english-push-subscription-change',subscriptionChanged)
  document.addEventListener('visibilitychange',queue)
  return()=>{
   stopped=true;clearTimeout(timer);clearInterval(interval)
   window.removeEventListener('online',queue)
   window.removeEventListener('focus',queue)
   window.removeEventListener('english-push-subscription-change',subscriptionChanged)
   document.removeEventListener('visibilitychange',queue)
  }
 },[payload])
}
