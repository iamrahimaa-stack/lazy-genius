import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';

const CONTACT_EMAIL = 'jellies.and.bean.01@gmail.com';

export function EmailTile() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    setCopied(false);
    triggerRef.current?.focus();
  };

  const handleCopy = async () => {
    let didCopy = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        didCopy = true;
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        didCopy = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        didCopy = false;
      }
    }

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 3000);
  };

  return (
    <>
      <div className="tile-slot">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setCopied(false);
          }}
          aria-label="gimme more to add"
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className="glass-tile group flex flex-col items-center justify-start pt-2.5 sm:pt-3.5 px-2 pb-2 gap-1.5 sm:gap-2 overflow-hidden select-none cursor-pointer"
        >
          <div
            style={{
              borderColor: 'var(--glass-border)',
              backgroundColor: 'var(--glass-fill)',
              color: 'var(--ink)',
            }}
            className="pointer-events-none w-[54px] h-[54px] sm:w-[72px] sm:h-[72px] shrink-0 rounded-2xl border border-dashed flex items-center justify-center"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="none"
              aria-hidden="true"
              className="w-8 h-8 sm:w-10 sm:h-10"
            >
              <path d="M12 4a1.5 1.5 0 0 1 1.5 1.5v5h5a1.5 1.5 0 0 1 0 3h-5v5a1.5 1.5 0 0 1-3 0v-5h-5a1.5 1.5 0 0 1 0-3h5v-5A1.5 1.5 0 0 1 12 4z" />
            </svg>
          </div>

          <span className="glass-tile-title pointer-events-none">
            gimme more to add
          </span>
        </button>
      </div>

      {isOpen && (
        <div
          className="glass-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={(event) => {
            if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
              handleClose();
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-modal-title"
            className="glass-modal relative w-full max-w-lg p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              style={{ color: 'var(--ink)' }}
              className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center transition-opacity hover:opacity-75 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ink)]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div
                style={{
                  borderColor: 'var(--glass-border)',
                  backgroundColor: 'var(--glass-fill)',
                  color: 'var(--ink)',
                }}
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
              >
                <Mail className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <p
                id="email-modal-title"
                style={{ color: 'var(--ink)' }}
                className="text-base sm:text-lg font-bold leading-snug"
              >
                Mail me on this ID to add more sites to this collection
              </p>
            </div>

            <div
              style={{
                borderColor: 'var(--glass-border)',
                backgroundColor: 'var(--glass-fill)',
              }}
              className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border p-3.5"
            >
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                style={{ color: 'var(--ink)' }}
                className="text-sm sm:text-[15px] font-bold underline underline-offset-4 sm:whitespace-nowrap break-words hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-[var(--ink)] rounded"
              >
                {CONTACT_EMAIL}
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="ink-control sm:ml-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" />
                    <span>copied yay &gt;u&lt;</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                    <span>copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
