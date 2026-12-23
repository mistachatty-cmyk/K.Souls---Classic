import React from 'react'
import ReactDOM from 'react-dom/client'
import KineticSouls from './pages/KineticSouls'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <KineticSouls />
  </React.StrictMode>,
)

// The only addition to the frozen Classic build: a way back to Modern.
const back = document.createElement("button");
back.textContent = "SWITCH TO MODERN";
back.style.cssText = "position:fixed;top:56px;left:12px;z-index:110;padding:8px 14px;background:#5947a4;color:#fff;border:1px solid #9a86f0;border-radius:4px;font:bold 11px monospace;cursor:pointer";
back.onclick = () => {
  try { localStorage.setItem("kinetic-souls-2.edition.v1", "modern"); } catch { /* storage blocked */ }
  if (import.meta.env.MODE === "single") { location.hash = "modern"; location.reload(); return; }
  location.href = "./index.html";
};
if (new URLSearchParams(location.search).get("embed") !== "card") document.body.appendChild(back);
