export type CoverCutout = 'alternating' | 'left' | 'right';
export const validCoverColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
export function standardCoverLayout(cutout: CoverCutout) {
  const right = cutout === 'right';
  return {
    logoX: right ? 470 : 120,
    logoY: 115,
    maxLogoWidth: 212,
    maxLogoHeight: 70,
    titleX: 103,
    titleY: 310,
    titleBoxX: 464,
    titleBoxY: 0,
    titleSize: 28,
    versionX: cutout === 'left' ? 80 : 103,
    versionY: 510,
    versionBoxX: 464,
    versionBoxY: 0,
    versionSize: 14,
    versionColor: '000000',
    companyX: cutout === 'left' ? 80 : 103,
    companyY: 550,
    companyBoxX: 464,
    companyBoxY: 0,
    companySize: 14,
    companyColor: '000000',
    establishmentLogoX: cutout === 'left' ? 80 : 103,
    establishmentLogoY: 620,
    maxEstablishmentLogoWidth: 240,
    maxEstablishmentLogoHeight: 60,
  };
}
export function coverTitleColor(color: string) {
  const rgb = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179
    ? '000000'
    : 'FFFFFF';
}
/** Background only. Logos and document text remain separate, editable Word elements. */
export function standardCoverSvg(color: string, cutout: CoverCutout) {
  if (!validCoverColor(color))
    throw new Error('Informe uma cor hexadecimal válida.');
  const upperX = cutout === 'right' ? 290 : 0;
  const lowerX = cutout === 'left' ? 0 : 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="790" height="1125" viewBox="0 0 790 1125"><rect width="790" height="1125" fill="white"/><rect x="24" y="24" width="742" height="1077" fill="${color}"/><rect x="${upperX}" y="72" width="500" height="160" rx="32" fill="white"/><rect x="${lowerX}" y="500" width="726" height="200" rx="32" fill="white"/></svg>`;
}
export async function standardCoverFile(
  color: string,
  cutout: CoverCutout,
): Promise<File> {
  const image = new Image();
  const url = URL.createObjectURL(
    new Blob([standardCoverSvg(color, cutout)], { type: 'image/svg+xml' }),
  );
  try {
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1580;
    canvas.height = 2250;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível criar a capa.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) =>
          result
            ? resolve(result)
            : reject(Error('Não foi possível criar a imagem.')),
        'image/png',
      ),
    );
    return new File([blob], 'capa-padrao.png', { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(url);
  }
}
