import { env } from "@/env.mjs";

type FontFamily = {
  fontName: string;
  fontUrlWoff2?: string;
  fontUrlWoff?: string;
  fontWeight?: number
};


type FontFamilies = {
  [key: string]: FontFamily;
};

const fontFamilies: FontFamilies = {
  universe_bpd: {
    fontName: 'NeoSansStd',
    fontUrlWoff2: `${env.HOSTNAME_URL}/assets/fonts/universe_bpd/NeoSansStd-Regular.woff2`,
    fontUrlWoff: `${env.HOSTNAME_URL}/assets/fonts/universe_bpd/NeoSansStd-Regular.woff`,
    fontWeight: 300
  },
  universe_repsol: {
    fontName: 'Repsol',
    fontUrlWoff2: `${env.HOSTNAME_URL}/assets/fonts/universe_repsol/repsol-regular.woff2`,
    fontUrlWoff: `${env.HOSTNAME_URL}/assets/fonts/universe_repsol/repsol-regular.woff`,
    fontWeight: 300
  },
  default: {
    fontName: 'sans-serif',
  },
};

export const getFontFaceStyle = (client: keyof FontFamilies): string => {
  const font = fontFamilies[client] || fontFamilies.default;

  if(!font) return '';


  if (client === 'default') {
    return `
      body {
        font-family: ${font.fontName};
      }
    `;
  }

  // Para clientes con fuentes personalizadas, incluir @font-face
  return `
    @font-face {
      font-family: '${font.fontName}';
      src: url('${font.fontUrlWoff2 ?? ''}') format('woff2'),
           url('${font.fontUrlWoff ?? ''}') format('woff');
      font-weight: ${font.fontWeight ?? 'normal'};
      font-style: normal;
    }
    body {
      font-family: '${font.fontName}', Arial, sans-serif;
    }
  `;
};
