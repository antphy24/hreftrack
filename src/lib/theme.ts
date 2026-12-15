/** Where the light/dark choice is kept in the browser. The other HreF apps use the same key. */
export const THEME_STORAGE_KEY = 'theme'

/**
 * Runs before first paint (inlined in <head> by the root layout) so a dark-mode user never sees a white flash.
 * Uses the saved choice, else the operating system's preference. Kept in a plain module, not the client
 * ThemeToggle file, because a value exported from a "use client" file reaches the server only as a reference.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`
