export const PKL_TOTAL = 10;
export const pklSlideSrc = (i: number) => `/pkl/slide-${String(i + 1).padStart(2, '0')}.jpg`;

let started = false;
const keep: HTMLImageElement[] = [];

// Called once while the boot screen is showing: downloads + decodes every slide
// and fetches the PKL app chunk, so the window opens instantly later.
export function preloadPkl() {
  if (started || typeof window === 'undefined') return;
  started = true;
  import('./PklApp').catch(() => {});
  for (let i = 0; i < PKL_TOTAL; i++) {
    const img = new Image();
    img.decoding = 'async';
    img.src = pklSlideSrc(i);
    img.decode?.().catch(() => {});
    keep.push(img); // keep references so the decoded images stay cached
  }
}
