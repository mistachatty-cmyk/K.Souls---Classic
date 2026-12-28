/** The owner's verdict on the retired look. Hand-drawn SVG; reusable over any screen. */
const CSS = `
.dtag{position:fixed;right:2vw;top:54%;height:min(68vh,520px);aspect-ratio:170/520;transform:translateY(-50%);z-index:105;pointer-events:none}
.dtag svg{width:100%;height:100%;overflow:visible}
.dtag .swing{transform-origin:85px 0;animation:dswing 3.4s ease-in-out infinite}
.dtag .drip{animation:ddrip 2.6s cubic-bezier(.5,0,.9,.6) infinite}
.dtag .stink{stroke-dasharray:18 14;animation:dstink 1.8s linear infinite}
.dtag .fly{animation:dfly 2.2s linear infinite;transform-origin:85px 250px}
.dtag .word{animation:dglitch 4s steps(1) infinite}
@keyframes dswing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes ddrip{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(70px);opacity:0}}
@keyframes dstink{to{stroke-dashoffset:-64}}
@keyframes dfly{to{transform:rotate(360deg)}}
@keyframes dglitch{0%,92%,100%{transform:none}93%{transform:translate(-4px,2px)}95%{transform:translate(4px,-2px)}97%{transform:translate(-2px,0)}}
@media (prefers-reduced-motion:reduce){.dtag *{animation:none!important}}
`;

export function DisgustTag() {
  return (
    <div className="dtag" role="img" aria-label="Disgusting: a retired look">
      <style>{CSS}</style>
      <svg viewBox="0 0 170 520">
        <g className="swing">
          <path d="M85 0V46" stroke="#c9b98a" strokeWidth="3" />
          <path d="M34 78 60 44h50l26 34v356q-8 22-20 4t-18 20q-7 34-20 6t-22-4q-8 20-14-8t-8-16z" fill="#9be22d" stroke="#1d3306" strokeWidth="6" strokeLinejoin="round" />
          <path d="M48 90v300" stroke="#d6ff7a" strokeWidth="6" strokeLinecap="round" opacity=".7" />
          <circle cx="85" cy="70" r="11" fill="#12240a" stroke="#d6ff7a" strokeWidth="4" />
          <g transform="translate(85 250) rotate(90)"><text className="word" textAnchor="middle" dominantBaseline="central" fontFamily="Impact, 'Arial Black', sans-serif" fontSize="50" letterSpacing="2" fill="#2a0b3d" stroke="#fff6c2" strokeWidth="5" paintOrder="stroke">DISGUSTING</text></g>
          <g transform="translate(85 424) rotate(-9)">
            <rect x="-44" y="-15" width="88" height="30" rx="3" fill="none" stroke="#a3122a" strokeWidth="3" />
            <text textAnchor="middle" dominantBaseline="central" fontFamily="monospace" fontWeight="bold" fontSize="13" fill="#a3122a">RETIRED</text>
          </g>
          {[[52, 470, 0], [86, 478, 0.9], [112, 455, 1.7]].map(([x, y, delay]) => (
            <path key={x} className="drip" style={{ animationDelay: `${delay}s` }} d={`M${x} ${y}q-9 14 0 19q9-5 0-19z`} fill="#9be22d" stroke="#1d3306" strokeWidth="2" />
          ))}
        </g>
        {[[14, 190], [156, 150], [150, 360]].map(([x, y]) => (
          <path key={y} className="stink" d={`M${x} ${y}q-14-18 0-36t0-36t0-36`} fill="none" stroke="#b6f15a" strokeWidth="4" strokeLinecap="round" />
        ))}
        {[0, 1].map((i) => (
          <g key={i} className="fly" style={{ animationDelay: `${-i * 1.1}s`, animationDirection: i ? "reverse" : "normal" }}>
            <g transform={`translate(${i ? 8 : 162} 250)`}>
              <ellipse cx="-4" cy="-5" rx="6" ry="3.5" fill="#dfe8ff" opacity=".85" transform="rotate(35 -4 -5)" />
              <ellipse cx="4" cy="-5" rx="6" ry="3.5" fill="#dfe8ff" opacity=".85" transform="rotate(-35 4 -5)" />
              <ellipse rx="4" ry="6" fill="#17121f" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
