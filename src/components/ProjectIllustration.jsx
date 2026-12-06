export default function ProjectIllustration({ type }) {
  if (type === 'sales') {
    return (
      <div className="relative flex h-40 w-full items-center justify-center overflow-hidden border-b border-white/[0.07] bg-[#0b0b0e] px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <svg
          viewBox="0 0 320 120"
          className="relative z-10 h-28 w-full max-w-[290px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Baseline */}
          <line x1="20" y1="98" x2="300" y2="98" stroke="#27272a" strokeWidth="1" />
          <line x1="20" y1="68" x2="300" y2="68" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="20" y1="38" x2="300" y2="38" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Bars */}
          <rect x="34" y="66" width="22" height="32" rx="3" fill="#27272a" />
          <rect x="72" y="52" width="22" height="46" rx="3" fill="#3f3f46" />
          <rect x="110" y="58" width="22" height="40" rx="3" fill="#27272a" />
          <rect x="148" y="34" width="22" height="64" rx="3" fill="#52525b" />
          <rect x="186" y="42" width="22" height="56" rx="3" fill="#3f3f46" />
          <rect x="224" y="22" width="22" height="76" rx="3" fill="#e4e4e7" />
          <rect x="262" y="30" width="22" height="68" rx="3" fill="#10b981" fillOpacity="0.85" />
          {/* Trend Line */}
          <path
            d="M45 62 L83 48 L121 54 L159 30 L197 38 L235 18 L273 24"
            stroke="#f4f4f5"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="235" cy="18" r="3.5" fill="#09090b" stroke="#f4f4f5" strokeWidth="1.75" />
          <circle cx="273" cy="24" r="3.5" fill="#10b981" stroke="#09090b" strokeWidth="1.5" />
        </svg>
        <span className="absolute right-3 bottom-2.5 rounded border border-white/[0.08] bg-zinc-900/90 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
          RFM · Anomaly · Forecast
        </span>
      </div>
    );
  }

  if (type === 'market') {
    return (
      <div className="relative flex h-40 w-full items-center justify-center overflow-hidden border-b border-white/[0.07] bg-[#0b0b0e] px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <svg
          viewBox="0 0 320 120"
          className="relative z-10 h-28 w-full max-w-[290px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Bollinger envelope */}
          <path
            d="M24 72 Q90 36 160 54 T296 28 L296 66 Q225 88 160 82 T24 96 Z"
            fill="#ffffff"
            fillOpacity="0.04"
          />
          <path d="M24 72 Q90 36 160 54 T296 28" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M24 96 Q90 66 160 82 T296 66" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />

          {/* Candlesticks */}
          {[
            { x: 42, top: 64, h: 18, wTop: 56, wBot: 88, up: true },
            { x: 76, top: 54, h: 16, wTop: 46, wBot: 76, up: true },
            { x: 110, top: 48, h: 20, wTop: 40, wBot: 74, up: false },
            { x: 144, top: 56, h: 18, wTop: 50, wBot: 82, up: true },
            { x: 178, top: 44, h: 22, wTop: 36, wBot: 72, up: false },
            { x: 212, top: 38, h: 20, wTop: 30, wBot: 66, up: true },
            { x: 246, top: 30, h: 18, wTop: 22, wBot: 56, up: true },
            { x: 280, top: 24, h: 16, wTop: 16, wBot: 48, up: true },
          ].map((c, idx) => (
            <g key={idx}>
              <line x1={c.x} y1={c.wTop} x2={c.x} y2={c.wBot} stroke={c.up ? '#10b981' : '#71717a'} strokeWidth="1.5" />
              <rect
                x={c.x - 5}
                y={c.top}
                width="10"
                height={c.h}
                rx="1.5"
                fill={c.up ? '#10b981' : '#52525b'}
              />
            </g>
          ))}
          {/* EMA curve */}
          <path
            d="M32 76 C88 60, 144 64, 196 52 C236 43, 268 34, 290 29"
            stroke="#f4f4f5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute right-3 bottom-2.5 rounded border border-white/[0.08] bg-zinc-900/90 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
          SMA · EMA · RSI · Backtest
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-40 w-full items-center justify-center overflow-hidden border-b border-white/[0.07] bg-[#0b0b0e] px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <svg
        viewBox="0 0 320 120"
        className="relative z-10 h-28 w-full max-w-[290px]"
        fill="none"
        aria-hidden="true"
      >
        {/* Vision bounding frame */}
        <rect x="24" y="22" width="84" height="76" rx="8" stroke="#3f3f46" strokeWidth="1.25" strokeDasharray="4 3" />
        <path d="M36 44 L54 44 M36 44 L36 62" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
        <path d="M96 44 L78 44 M96 44 L96 62" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
        <path d="M36 78 L54 78 M36 78 L36 66" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
        <path d="M96 78 L78 78 M96 78 L96 66" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
        <rect x="53" y="48" width="26" height="24" rx="4" fill="#27272a" stroke="#71717a" strokeWidth="1.2" />

        {/* Transfer learning pipeline */}
        <line x1="108" y1="60" x2="142" y2="60" stroke="#52525b" strokeWidth="1.5" />
        <rect x="142" y="34" width="66" height="52" rx="8" fill="#18181b" stroke="#52525b" strokeWidth="1.25" />
        <circle cx="161" cy="50" r="4" fill="#e4e4e7" />
        <circle cx="161" cy="70" r="4" fill="#71717a" />
        <circle cx="189" cy="60" r="5" fill="#10b981" />
        <line x1="165" y1="50" x2="184" y2="59" stroke="#71717a" strokeWidth="1.2" />
        <line x1="165" y1="70" x2="184" y2="61" stroke="#71717a" strokeWidth="1.2" />

        {/* 7-class output pills */}
        <line x1="208" y1="60" x2="232" y2="60" stroke="#52525b" strokeWidth="1.5" />
        <rect x="232" y="26" width="66" height="16" rx="4" fill="#18181b" stroke="#3f3f46" />
        <rect x="232" y="52" width="66" height="16" rx="4" fill="#10b981" fillOpacity="0.16" stroke="#10b981" strokeOpacity="0.6" />
        <rect x="232" y="78" width="66" height="16" rx="4" fill="#18181b" stroke="#3f3f46" />
      </svg>
      <span className="absolute right-3 bottom-2.5 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
        7 Classes · Edge Plan
      </span>
    </div>
  );
}
