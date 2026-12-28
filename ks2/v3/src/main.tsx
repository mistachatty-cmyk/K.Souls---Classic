import React from 'react'
import ReactDOM from 'react-dom/client'
import KineticSouls from './pages/KineticSouls'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <KineticSouls />
  </React.StrictMode>,
)

// The only addition to the frozen 3.0 build: a way back to the current one, shown on its menu.
const back = document.createElement("button");
back.textContent = "BACK TO LATEST";
back.style.cssText = "position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:940;padding:10px 14px;background:#5947a4;color:#fff;border:1px solid #9a86f0;border-radius:4px;font:bold 11px monospace;cursor:pointer";
back.onclick = () => { location.href = "./index.html"; };
document.body.appendChild(back);
setInterval(() => { back.hidden = !document.querySelector('nav[aria-label="Credits"]'); }, 300);
