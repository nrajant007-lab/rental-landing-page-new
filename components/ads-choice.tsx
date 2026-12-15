'use client';
import { useEffect, useState } from 'react';

const key = 'mets.ads.v1';
const account = 'AW-18627037552';
const labels = {
  phone: 'nxyZCJa098wdEPCSiLJF',
  whatsapp: 'FdJVCJm098wdEPCSiLJF',
  rental: 'WtFYCJy098wdEPCSiLJF',
};
type TagWindow = Window & { dataLayer?: unknown[], gtag?: (...args: unknown[]) => void };
let enabled = false;
function configure(allow: boolean) {
  if (enabled === allow) return;
  enabled = allow;
  const w = window as TagWindow;
  w.dataLayer ||= [];
  const fresh = !w.gtag;
  w.gtag ||= function () { w.dataLayer!.push(arguments); };
  const choice = allow ? 'granted' : 'denied';
  w.gtag('consent', fresh ? 'default' : 'update', {
    ad_storage: choice, ad_user_data: choice, ad_personalization: 'denied',
    ...(fresh ? {analytics_storage:'denied'} : {})
  });
  if (!allow) return;
  if (fresh) w.gtag('js', new Date());
  w.gtag('config', account, {
    allow_ad_personalization_signals:false, allow_user_provided_data:false,
    send_page_view:false, page_location:location.origin+'/', page_referrer:''
  });
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+account;
    document.head.appendChild(script);
  }
}
function record(action:keyof typeof labels, extra:Record<string,unknown> = {}) {
  if (!enabled) return;
  (window as TagWindow).gtag?.('event','conversion',{
    send_to:account+'/'+labels[action],value:0,currency:'USD',
    page_location:location.origin+'/',page_referrer:'', ...extra
  });
}
function onClick(e:MouseEvent) {
  if (!e.isTrusted || !(e.target instanceof Element)) return;
  const a = e.target.closest('a[href]');
  if (!(a instanceof HTMLAnchorElement)) return;
  if (a.protocol==='tel:') record('phone');
  else if (a.protocol==='whatsapp:' || (a.protocol==='https:' &&
    ['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(a.hostname))) record('whatsapp');
}

export default function AdsChoice({hidden=false}:{hidden?:boolean}) {
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    function sync(){
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(key)||'null'); } catch {}
      const valid = saved && saved.until>Date.now();
      setOpen(!valid);
      configure(Boolean(valid && saved.allow===true));
    }
    sync();
    window.addEventListener('storage',sync);
    document.addEventListener('click',onClick,true);
    return ()=>{window.removeEventListener('storage',sync);document.removeEventListener('click',onClick,true);};
  },[]);
  function choose(allow:boolean){
    try {localStorage.setItem(key,JSON.stringify({allow,until:Date.now()+15552000000}));} catch {}
    setOpen(false);
    configure(allow);
  }
  const style={background:'#fff',color:'#153c52',border:'1px solid #b4cbd6',borderRadius:8,padding:'8px 12px',fontSize:13,cursor:'pointer'};
  if(hidden) return null;
  return open ? <section aria-label="Google Ads measurement" style={{...style,cursor:'auto',width:'min(350px, 90vw)',lineHeight:1.5,boxShadow:'0 4px 18px #132d4422'}}>
    <p style={{margin:'4px 0 10px'}}>Allow Google Ads cookies to measure phone and WhatsApp clicks and saved rental requests? We exclude form details and keep ad personalization off.</p>
    <button type="button" style={style} onClick={()=>choose(true)}>Allow measurement</button>{' '}
    <button type="button" style={style} onClick={()=>choose(false)}>Decline</button>
  </section> : <button type="button" style={style} onClick={()=>setOpen(true)}>Ad preferences</button>;
}

export function rentalSaved(id:string) {
  if (!enabled) return Promise.resolve();
  return new Promise<void>(resolve=>{
    const timer = setTimeout(resolve,800);
    try {
      record('rental',{transaction_id:id,event_callback:()=>{clearTimeout(timer);resolve();}});
    } catch { clearTimeout(timer); resolve(); }
  });
}
