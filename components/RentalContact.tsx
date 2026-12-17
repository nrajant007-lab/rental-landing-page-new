const message = 'Hello METS Nepal, I would like to rent a 5-litre oxygen concentrator for NPR 5,000 per month. Please confirm availability and delivery.';
export function WhatsApp({variant}:{variant:'nav'|'hero'|'float'}) {
  return <a href={'https://wa.me/9779841449957?text='+encodeURIComponent(message)}
    target="_blank" rel="noopener noreferrer" aria-label="WhatsApp rental enquiry (opens in a new tab)"
    className={'rent-chat chat-'+variant}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 21l1.4-5A9.5 9.5 0 1 1 8 20z"/>
      <path fill="currentColor" stroke="none" d="M8 6.8q-3 2 1 7t7 3q1.5-1 1-2l-3-1.6-1.3 1.3q-2.6-1.4-3.5-3.5l1.1-1.3-1.4-3z"/>
    </svg>
    <span>WhatsApp{variant==='hero'?' enquiry':''}</span>
  </a>
}
export function ContactDock(){
  return <div className="rent-dock">
    <a className="rent-call" href="tel:+97715268736">Call Now</a>
    <WhatsApp variant="float"/>
  </div>
}
