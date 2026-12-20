'use client';

import { useEffect, useRef, useState } from 'react';

const seenKey = 'mets-flodesk-signup-seen';

export default function FlodeskSignupPopup() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(seenKey)) return;
    } catch {
      // Continue without session storage if the browser blocks it.
    }

    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(seenKey, '1');
      } catch {
        // The popup still works when storage is unavailable.
      }
      setOpen(true);
    }, 7000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !rootRef.current) return;
    const host = rootRef.current;
    let cancelled = false;
    async function mountForm() {
      try {
        const response = await fetch('/flodesk-signup.html', {cache:'no-cache'});
        if (!response.ok) throw Error('Form unavailable');
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        const form = page.querySelector('[data-ff-el="root"]');
        const fd = (window as Window & {fd?: (cmd:string, config:object)=>void}).fd;
        if (cancelled) return;
        if (!form || !fd || form.querySelector('script') ||
            form.querySelector('form')?.action !== 'https://form.flodesk.com/forms/6b1833fa8a26da2bb949cdf2/submit') throw Error('Form unavailable');
        host.replaceChildren(document.importNode(form,true));
        fd('form:handle',{formId:'6b1833fa8a26da2bb949cdf2',rootEl:'.ff-6b1833fa8a26da2bb949cdf2'});
      } catch {
        if (!cancelled) host.textContent = 'Unable to load the signup form. Please use the link below.';
      }
    }
    void mountForm();
    return () => {cancelled = true;};
  },[open]);

  if (!open) return <div className="consult-open"><button type="button" className="button" onClick={()=>setOpen(true)}>Get a free consultation</button></div>;

  return (
    <div className="flodesk-popup-backdrop" onClick={(event) => {
      if (event.target === event.currentTarget) setOpen(false);
    }}>
      <section className="flodesk-popup-dialog" role="dialog" aria-modal="true" aria-label="Free oxygen concentrator consultation with METS Nepal">
        <button ref={closeRef} className="flodesk-popup-close" type="button" aria-label="Close signup form" onClick={() => setOpen(false)}>×</button>
        <div ref={rootRef} className="consult-form" aria-live="polite">Loading signup form…</div>
        <p className="consult-help">If a verification box appears, tick it and wait for the confirmation page. <a href="/flodesk-signup.html" target="_blank" rel="noopener noreferrer">Open form in a new tab</a></p>
        <p className="flodesk-popup-note">By signing up, you agree to receive consultation and follow-up emails from METS Nepal. You can unsubscribe at any time.</p>
      </section>
    </div>
  );
}
