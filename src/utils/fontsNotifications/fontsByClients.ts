import { env } from "@/env.mjs";

type FontFamily = {
  fontName: string;
  fontUrlWoff2?: string;
  fontUrlWoff?: string;
};


type FontFamilies = {
  [key: string]: FontFamily;
};

const fontFamilies: FontFamilies = {
  universe_bpd: {
    fontName: 'NeoSansStd',
    fontUrlWoff2: `${env.NEXTAUTH_URL}/assets/fonts/universe_bpd/NeoSansStd-Regular.woff2`,
    fontUrlWoff: `${env.NEXTAUTH_URL}/assets/fonts/universe_bpd/NeoSansStd-Regular.woff`,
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
      font-weight: normal;
      font-style: normal;
    }
    body {
      font-family: '${font.fontName}', Arial, sans-serif;
    }
  `;
};
