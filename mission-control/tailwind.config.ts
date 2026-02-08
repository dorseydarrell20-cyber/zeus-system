import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f1115',
        surface: '#1c1e26',
        surfaceHover: '#252830',
        border: '#2d313a',
        text: '#e8e9ed',
        textMuted: '#9496a1',
        primary: '#5e6ad2',
        primaryHover: '#4b55c9',
        success: '#46a758',
        warning: '#d29922',
        danger: '#d94040',
      },
    },
  },
  plugins: [],
};

export default config;
