import { useEffect } from 'react';

let lockCount = 0;
let savedScrollY = 0;
let prevHtmlOverflow = '';
let prevHtmlOverscroll = '';
let prevHtmlScrollBehavior = '';
let prevBodyOverflow = '';
let prevBodyOverscroll = '';
let prevBodyPosition = '';
let prevBodyTop = '';
let prevBodyLeft = '';
let prevBodyRight = '';
let prevBodyWidth = '';

function lockScroll() {
  if (lockCount === 0) {
    const html = document.documentElement;
    const body = document.body;

    savedScrollY = window.scrollY || html.scrollTop || 0;

    prevHtmlOverflow = html.style.overflow;
    prevHtmlOverscroll = html.style.overscrollBehavior;
    prevHtmlScrollBehavior = html.style.scrollBehavior;
    prevBodyOverflow = body.style.overflow;
    prevBodyOverscroll = body.style.overscrollBehavior;
    prevBodyPosition = body.style.position;
    prevBodyTop = body.style.top;
    prevBodyLeft = body.style.left;
    prevBodyRight = body.style.right;
    prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';

    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${savedScrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
  }
  lockCount += 1;
}

function unlockScroll() {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;

  const html = document.documentElement;
  const body = document.body;

  html.style.overflow = prevHtmlOverflow;
  html.style.overscrollBehavior = prevHtmlOverscroll;
  html.style.scrollBehavior = 'auto';

  body.style.overflow = prevBodyOverflow;
  body.style.overscrollBehavior = prevBodyOverscroll;
  body.style.position = prevBodyPosition;
  body.style.top = prevBodyTop;
  body.style.left = prevBodyLeft;
  body.style.right = prevBodyRight;
  body.style.width = prevBodyWidth;

  window.scrollTo(0, savedScrollY);

  // Restore scroll-behavior on the next frame so the jump back is instant
  requestAnimationFrame(() => {
    html.style.scrollBehavior = prevHtmlScrollBehavior;
  });
}

/**
 * Bulletproof mobile + desktop scroll lock (handles iOS Safari, Android Chrome,
 * Lenis, and nested/overlapping overlays via reference counting).
 */
export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lockScroll();
    return () => unlockScroll();
  }, [active]);
}
