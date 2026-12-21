export function HouseArt({ city, label }: { city?: string; label?: string }) {
  const tone = cityTone(city);
  return (
    <div className="house-art" style={{ background: tone.wash }}>
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="house-art-svg">
        <rect x="0" y="0" width="320" height="180" fill={tone.wash} />
        <rect x="0" y="128" width="320" height="52" fill={tone.ground} />
        <path d="M48 128 L160 42 L272 128 Z" fill={tone.roof} />
        <rect x="78" y="88" width="164" height="52" fill={tone.wall} />
        <rect x="146" y="104" width="28" height="36" fill={tone.door} />
        <rect x="96" y="102" width="28" height="22" fill={tone.window} />
        <rect x="196" y="102" width="28" height="22" fill={tone.window} />
        <rect x="214" y="58" width="16" height="28" fill={tone.roof} />
        <circle cx="58" cy="118" r="16" fill={tone.tree} />
        <rect x="55" y="118" width="6" height="18" fill={tone.door} />
        <circle cx="268" cy="122" r="12" fill={tone.tree} />
      </svg>
      <div className="house-art-caption">
        <span>{city ? `${city}, Michigan` : "Michigan estate"}</span>
        <strong>{label ?? "Contents ready for offers"}</strong>
      </div>
    </div>
  );
}

function cityTone(city?: string) {
  const key = (city ?? "").toLowerCase();
  if (key.includes("fenton")) {
    return { wash: "#d7e4df", ground: "#8eaa9c", roof: "#1f4d45", wall: "#f4efe4", door: "#8a4b2f", window: "#c9ddd4", tree: "#2f6b58" };
  }
  if (key.includes("blanc")) {
    return { wash: "#ead9cc", ground: "#c4a48c", roof: "#6d3428", wall: "#f7efe6", door: "#3d2a24", window: "#e7d3c4", tree: "#7a4a32" };
  }
  if (key.includes("brighton")) {
    return { wash: "#e4dcc8", ground: "#b7a57a", roof: "#3d4a38", wall: "#f6f1e4", door: "#6b4a28", window: "#d9e0d2", tree: "#4d6744" };
  }
  return { wash: "#d9e3d4", ground: "#9aaf8d", roof: "#234338", wall: "#f7f1e6", door: "#7a4328", window: "#d5e4dc", tree: "#2c5a45" };
}
