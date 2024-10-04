/* eslint-disable @typescript-eslint/no-non-null-assertion */
export const pickColorBasedOnBackground = (bgColor: string, darkColor = '#000000', lightColor = '#FFFFFF') => {
  // based on W3C Recomendations (WCAG 2.0): https://www.w3.org/TR/WCAG20/#relativeluminancedef
  let safeBgColor = bgColor; // #000 -> #000000
  if (safeBgColor.length === 4) {
    const firstColor = bgColor.substring(1, 2);
    const secondColor = bgColor.substring(2, 3);
    const thirdColor = bgColor.substring(3, 4);
    safeBgColor = `#${firstColor}${firstColor}${secondColor}${secondColor}${thirdColor}${thirdColor}`;
  }
  const color = safeBgColor.charAt(0) === '#' ? safeBgColor.substring(1, 7) : safeBgColor;

  const r = parseInt(color.substring(0, 2), 16); // hexToR
  const g = parseInt(color.substring(2, 4), 16); // hexToG
  const b = parseInt(color.substring(4, 6), 16); // hexToB
  const uiColors = [r / 255, g / 255, b / 255];
  const c = uiColors.map((col) => {
    if (col <= 0.03928) {
      return col / 12.92;
    }
    return Math.pow((col + 0.055) / 1.055, 2.4);
  });
  const L = 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;

  return L > 0.179 ? darkColor : lightColor;
};
