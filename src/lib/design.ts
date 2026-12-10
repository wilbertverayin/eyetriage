// Shared by the server layout (head script) and the client toggle; keep it free of "use client".

export const DESIGN_STORAGE_KEY = "eyetriage-design";
export const CLASSIC_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Playfair+Display:wght@400..900&display=swap";

/**
 * Runs in <head> before paint: applies the saved design and loads its fonts,
 * so a classic visitor does not see the new design flash first.
 */
export const DESIGN_INIT_SCRIPT = `try{if(localStorage.getItem("${DESIGN_STORAGE_KEY}")==="classic"){document.documentElement.dataset.design="classic";var l=document.createElement("link");l.rel="stylesheet";l.href="${CLASSIC_FONTS_HREF}";l.id="classic-fonts";document.head.appendChild(l);}}catch(e){}`;
