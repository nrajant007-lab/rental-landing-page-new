'use client';

import { useEffect, useRef, useState } from 'react';

const seenKey = 'mets-flodesk-signup-seen';

export default function FlodeskSignupPopup() {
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

  if (!open) return null;

  return (
    <div className="flodesk-popup-backdrop" onClick={(event) => {
      if (event.target === event.currentTarget) setOpen(false);
    }}>
      <section className="flodesk-popup-dialog" role="dialog" aria-modal="true" aria-label="Free oxygen concentrator consultation with METS Nepal">
        <button ref={closeRef} className="flodesk-popup-close" type="button" aria-label="Close signup form" onClick={() => setOpen(false)}>×</button>
        <iframe className="flodesk-popup-frame" src="/flodesk-signup.html" title="Flodesk email signup form" />
        <p className="flodesk-popup-note">By signing up, you agree to receive consultation and follow-up emails from METS Nepal. You can unsubscribe at any time.</p>
      </section>
    </div>
  );
}
