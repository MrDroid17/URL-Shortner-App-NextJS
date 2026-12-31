export const THEME_STORAGE_KEY = "theme";

// Runs before first paint: the saved choice wins, otherwise follow the system.
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}document.documentElement.classList.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)})()`;
