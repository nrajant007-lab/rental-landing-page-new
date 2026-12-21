'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    fd?: (command: string, options: { formId: string; containerEl: string }) => void;
  }
}

const seenKey = 'mets-flodesk-signup-seen';
const formId = '6b1833fa8a26da2bb949cdf2';
const containerId = `fd-form-${formId}`;

export default function FlodeskSignupPopup() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(seenKey)) return;
    } catch { /* Storage may be unavailable. */ }
    const timer = window.setTimeout(() => {
      try { window.sessionStorage.setItem(seenKey, '1'); } catch { /* Continue without storage. */ }
      setMounted(true);
      setOpen(true);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mounted || initialized.current) return;
    // The Flodesk header snippet in the root layout queues calls until its script loads.
    if (typeof window.fd === 'function') {
      window.fd('form', { formId, containerEl: `#${containerId}` });
      initialized.current = true;
    }
  }, [mounted]);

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

  return <>
    {!open && <div className="consult-open"><button type="button" className="button" onClick={() => { setMounted(true); setOpen(true); }}>Get a free consultation</button></div>}
    {mounted && (
      <div className="flodesk-popup-backdrop" hidden={!open} style={!open ? { display: 'none' } : undefined} onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}>
        <section className="flodesk-popup-dialog" role="dialog" aria-modal={open ? true : undefined} aria-label="Free oxygen concentrator consultation with METS Nepal">
          <button ref={closeRef} className="flodesk-popup-close" type="button" aria-label="Close signup form" onClick={() => setOpen(false)}>×</button>
          <div id={containerId} className="flodesk-popup-form" />
          <p className="consult-help">Having trouble? <a href="/flodesk-signup.html" target="_blank" rel="noopener noreferrer">Open form in a new tab</a></p>
          <p className="flodesk-popup-note">By signing up, you agree to receive consultation and follow-up emails from METS Nepal. You can unsubscribe at any time.</p>
        </section>
      </div>
    )}
  </>;
}
