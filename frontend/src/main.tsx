import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
/* Only the five faces actually used — every font file is inlined, so each
   one we drop is weight the first paint no longer has to carry. */
import "@fontsource/fraunces/latin-400.css";
import "@fontsource/fraunces/latin-400-italic.css";
import "@fontsource/fraunces/latin-700.css";
import "@fontsource/public-sans/latin-400.css";
import "@fontsource/public-sans/latin-600.css";
import "./index.css";
import App from "./App";

const rootEl = document.getElementById("root");
const preloader = document.getElementById("preloader");

createRoot(rootEl!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

/* Dismiss the inline preloader as soon as the first React frame has painted,
   and at the latest after 4 seconds (in case hydration stalls). */
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    preloader?.classList.add("done");
    setTimeout(() => preloader?.remove(), 500);
  });
});
window.setTimeout(() => {
  preloader?.classList.add("done");
  setTimeout(() => preloader?.remove(), 500);
}, 4000);
