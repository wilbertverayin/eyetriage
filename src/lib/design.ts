// Shared by the server layout (head script) and the client toggle; keep it free of "use client".
// The classic (orange) design is the default; "new" is stored when someone picks the new design.

export type Design = 'classic' | 'new';

export const DESIGN_STORAGE_KEY = 'eyetriage-design';
export const DEFAULT_DESIGN: Design = 'classic';

/** Fonts for the default (classic) design plus the mono face both designs use. */
export const BASE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Playfair+Display:wght@400..900&family=IBM+Plex+Mono:wght@400;500&display=swap';
/** Loaded only when the new design is on. */
export const NEW_FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap';

export const FAVICON: Record<Design, string> = {
  classic: '/icon-classic.svg',
  new: '/icon-new.svg',
};

/**
 * Runs in <head> before paint: adds the tab icon for the active design and switches to the
 * new design when that was the saved choice, so a returning visitor sees no flash. The icon
 * link is made here, not in JSX, so React never re-renders it over the active design's icon.
 */
export const DESIGN_INIT_SCRIPT = `(function(){var d=document.documentElement,n=false;try{n=localStorage.getItem("${DESIGN_STORAGE_KEY}")==="new"}catch(e){}var f=document.createElement("link");f.rel="icon";f.type="image/svg+xml";f.id="app-icon";f.href=n?"${FAVICON.new}":"${FAVICON.classic}";document.head.appendChild(f);if(n){delete d.dataset.design;var l=document.createElement("link");l.rel="stylesheet";l.href="${NEW_FONTS_HREF}";l.id="new-fonts";document.head.appendChild(l)}})();`;
