export function cardStyle(theme) {
  if (!theme) return {};
  const {
    primary = '#1e3a8a',
    accent = '#f59e0b',
    cardBg = '#ffffff',
    gradient = '',
  } = theme;
  return {
    background: gradient || cardBg,
    border: `2px solid ${accent}`,
    borderRadius: 14,
    overflow: 'hidden',
    boxShadow: `0 6px 18px ${hexToRgba(primary, 0.15)}`,
    display: 'flex',
    flexDirection: 'column',
    color: '#1a1a1a',
  };
}

export function headerStyle(theme) {
  if (!theme) return {};
  const {
    primary = '#1e3a8a',
    secondary = '#3b82f6',
    gradient = '',
    text = '#ffffff',
  } = theme;
  return {
    background: gradient || `linear-gradient(135deg, ${primary}, ${secondary})`,
    color: text,
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  };
}

export function badgeStyle(theme) {
  if (!theme) return {};
  const { accent = '#f59e0b', text = '#ffffff' } = theme;
  return {
    background: accent,
    color: text,
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    display: 'inline-block',
  };
}

export function buttonStyle(theme) {
  if (!theme) return {};
  const { primary = '#1e3a8a', secondary = '#3b82f6', text = '#ffffff' } = theme;
  return {
    background: `linear-gradient(135deg, ${primary}, ${secondary})`,
    color: text,
    border: 'none',
    padding: '8px 14px',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
  };
}

export function outlineButtonStyle(theme) {
  if (!theme) return {};
  const { primary = '#1e3a8a' } = theme;
  return {
    background: 'transparent',
    color: primary,
    border: `1.5px solid ${primary}`,
    padding: '8px 14px',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
  };
}

function hexToRgba(hex, alpha = 1) {
  try {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  } catch {
    return hex;
  }
}