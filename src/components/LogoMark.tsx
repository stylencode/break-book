/**
 * The BreakBook mark: a black bookmark ribbon hanging into a yellow rounded
 * tile, with an Anton B cut out of it. Drawn on a 64×64 grid; the same shape
 * is used for the favicon, app icons and share images. Fill it with
 * fillRule="evenodd" so the B shows through the ribbon.
 */
export const LOGO_MARK_PATH =
  "M16 0H48V57L32 47L16 57ZM26.11 36V12H32.61Q35.23 12 36.42 13.28Q37.62 14.55 37.62 17.48V18.53Q37.62 20.22 37.01 21.27Q36.4 22.32 35.16 22.65Q36.79 23.06 37.34 24.57Q37.89 26.07 37.89 28.24Q37.89 30.57 37.45 32.32Q37.02 34.06 35.87 35.03Q34.73 36 32.61 36ZM30.8 21.04H31.78Q32.45 21.04 32.64 20.52Q32.83 20 32.83 19.28V16.87Q32.83 15.71 31.81 15.71H30.8ZM31.28 31.77Q33.15 31.77 33.15 30V27Q33.15 25.98 32.84 25.38Q32.53 24.79 31.69 24.79H30.8V31.75Q31.1 31.77 31.28 31.77Z";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" className="fill-accent" />
      <path d={LOGO_MARK_PATH} fillRule="evenodd" className="fill-on-accent" />
    </svg>
  );
}
