/** Fixed screen footprint shared by real and residual risk badges. */
export const INVENTORY_RISK_PILL_LENGTH = 160;
export const INVENTORY_RISK_PILL_THICKNESS = 40;

/** Pick the higher WCAG contrast against the actual semantic background. */
export function inventoryRiskPillTextColor(background: string): string {
  const hex = background.trim().replace(/^#/, '');
  const normalized = /^[\da-f]{3}$/i.test(hex)
    ? hex.split('').map((c) => c + c).join('')
    : hex;
  if (!/^[\da-f]{6}$/i.test(normalized)) return '#1a1a1a';
  const channels = [0, 2, 4].map((offset) => {
    const value = parseInt(normalized.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05)
    ? '#000000'
    : '#ffffff';
}
