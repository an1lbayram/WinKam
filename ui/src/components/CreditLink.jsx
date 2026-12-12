import { useEffect, useRef } from 'react';

const CREDIT_URL = 'https://an1lbayram.vercel.app';

/**
 * "<Created by an1lbayram/>" signature button. On hover or keyboard focus the
 * border lights up, the brackets open and a caret blinks. On touch screens the
 * footer copy plays the same animation while it is on screen (`live`).
 */
export default function CreditLink({ placement = 'footer', live = false, onOpen }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!live || !el || !('IntersectionObserver' in window)) return undefined;
    if (!window.matchMedia || !window.matchMedia('(hover: none)').matches) return undefined;
    const observer = new window.IntersectionObserver(
      ([entry]) => el.classList.toggle('is-live', entry.isIntersecting),
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [live]);

  const handleClick = (event) => {
    if (!onOpen) return;
    event.preventDefault();
    onOpen(CREDIT_URL);
  };

  return (
    <a
      ref={ref}
      className={placement === 'header' ? 'credit-btn credit-btn-small' : 'credit-btn'}
      href={CREDIT_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={`credit-link-${placement}`}
      onClick={handleClick}
    >
      <span className="credit-bracket">&lt;</span>
      <span className="credit-label">
        Created by <span className="credit-name">an1lbayram</span>
      </span>
      <span className="credit-bracket">/&gt;</span>
      <span className="credit-caret" aria-hidden="true" />
      <span className="credit-line" aria-hidden="true" />
      <span className="credit-sr">(yeni sekmede açılır)</span>
    </a>
  );
}
