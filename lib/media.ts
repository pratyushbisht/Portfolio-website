/**
 * Where the boards become one normal scrolling column: phones, small tablets, and
 * phones held sideways (the scaled board would be too small to read on those).
 * Keep in sync with the same query in components/board/board.css and app/globals.css.
 */
export const COLUMN_QUERY = "(max-width: 1023.98px), (max-height: 500px)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export const isColumn = () => window.matchMedia(COLUMN_QUERY).matches;
export const isCalm = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** Set for the browser session as soon as any page loads, so the icon intro can only play once. */
export const INTRO_KEY = "icon-intro-done";

/**
 * Runs in <head> before the first paint:
 * - decides whether the icon intro plays (Home opened first, board layout, motion allowed);
 * - gives the board its starting scale, so it does not jump when React takes over.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement,m=function(q){return matchMedia(q).matches};
try{var s=sessionStorage.getItem("${INTRO_KEY}");sessionStorage.setItem("${INTRO_KEY}","1");
if(!s&&location.pathname==="/"&&!location.hash&&!m("${COLUMN_QUERY}")&&!m("${REDUCED_MOTION_QUERY}"))d.setAttribute("data-icon-intro","")}catch(e){}
d.style.setProperty("--board-scale",Math.min(d.clientWidth/1400,(innerHeight-150)/600))})()`;
