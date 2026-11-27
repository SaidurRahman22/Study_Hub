import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

/* After a deploy, a tab opened before it still asks for the OLD script
 * chunks (their names carry a content hash). If one is gone, reload once to
 * pick up the new build instead of showing "Failed to fetch dynamically
 * imported module". The timestamp guard stops a reload loop if the chunk is
 * genuinely missing from the new build too. */
window.addEventListener("vite:preloadError", (event) => {
  const KEY = "shb-chunk-reload";
  let last = 0;
  try {
    last = Number(sessionStorage.getItem(KEY) || 0);
  } catch {
    /* storage blocked: still try once */
  }
  if (Date.now() - last < 10_000) return; // reloaded just now: let it fail
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
