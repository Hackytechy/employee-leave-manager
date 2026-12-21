// Small original inline-SVG illustrations for the "liquid glass" theme.
// Simple shapes only — no copied characters, brands, or external images.

export function Mascot({ size = 96 }) {
  return (
    <svg
      className="mascot"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="60" cy="108" rx="28" ry="6" fill="currentColor" opacity="0.08" />
      {/* back arm (waves) */}
      <g className="mascot-arm mascot-arm--back">
        <ellipse cx="30" cy="64" rx="9" ry="16" fill="url(#mascotGradient)" />
      </g>
      {/* body */}
      <circle cx="60" cy="62" r="38" fill="url(#mascotGradient)" />
      {/* front arm (waves) */}
      <g className="mascot-arm mascot-arm--front">
        <ellipse cx="90" cy="64" rx="9" ry="16" fill="url(#mascotGradient)" />
      </g>
      {/* cheeks */}
      <circle cx="42" cy="68" r="5" fill="#ff8fab" opacity="0.5" />
      <circle cx="78" cy="68" r="5" fill="#ff8fab" opacity="0.5" />
      {/* eyes */}
      <circle cx="47" cy="56" r="4.5" fill="#2a2a3c" />
      <circle cx="73" cy="56" r="4.5" fill="#2a2a3c" />
      <circle cx="48.5" cy="54.5" r="1.3" fill="#fff" />
      <circle cx="74.5" cy="54.5" r="1.3" fill="#fff" />
      {/* smile */}
      <path d="M48 72c4 5 20 5 24 0" stroke="#2a2a3c" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* antenna */}
      <line x1="60" y1="24" x2="60" y2="14" stroke="#7c6cf6" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="11" r="4" fill="#ffd166" />
      <defs>
        <linearGradient id="mascotGradient" x1="22" y1="24" x2="98" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a78bfa" />
          <stop offset="0.5" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#34d399" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function EmptyState({ label = 'Nothing here yet', size = 96 }) {
  return (
    <div className="empty-state">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="60" cy="100" rx="34" ry="6" fill="currentColor" opacity="0.06" />
        <rect x="28" y="52" width="64" height="40" rx="10" fill="url(#trayGradient)" opacity="0.9" />
        <rect x="28" y="52" width="64" height="14" rx="7" fill="#fff" opacity="0.35" />
        <path d="M40 52 L48 36 H72 L80 52" stroke="url(#trayGradient)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="94" cy="34" r="4" fill="#ffd166" />
        <circle cx="22" cy="40" r="3" fill="#60a5fa" />
        <circle cx="86" cy="80" r="2.5" fill="#fff" opacity="0.7" />
        <defs>
          <linearGradient id="trayGradient" x1="28" y1="36" x2="92" y2="92" gradientUnits="userSpaceOnUse">
            <stop stopColor="#a78bfa" />
            <stop offset="1" stopColor="#60a5fa" />
          </linearGradient>
        </defs>
      </svg>
      <p className="empty-state-label">{label}</p>
    </div>
  );
}

const AVATAR_COLORS = ['#a78bfa', '#60a5fa', '#34d399', '#f472b6', '#f59e0b', '#38bdf8'];

function colorForName(name) {
  const code = (name || '?').charCodeAt(0) + (name || '?').length;
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

function initialsForName(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export function Avatar({ name, size = 32 }) {
  const initials = initialsForName(name);
  const color = colorForName(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className="avatar"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="20" fill={color} />
      <text
        x="20"
        y="20"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#fff"
        fontSize="15"
        fontWeight="600"
        fontFamily="inherit"
      >
        {initials}
      </text>
    </svg>
  );
}
