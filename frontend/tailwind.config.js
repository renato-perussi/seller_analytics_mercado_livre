/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ml: {
          yellow: '#FFE600',
          'yellow-hover': '#F5DC00',
          navy: '#2D3277',
          'navy-dark': '#1E2255',
          blue: '#3483FA',
          'blue-hover': '#2968C8',
          'blue-light': '#EBF3FF',
          success: '#00A650',
          'success-light': '#EAF8E6',
          'gray-bg': '#EEEEEE',
          border: '#E0E0E0',
          muted: '#999999',
        },
        surface: {
          light: '#EEEEEE',
          card: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: [
          'Proxima Nova',
          '-apple-system',
          'Helvetica Neue',
          'Helvetica',
          'Roboto',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(0, 0, 0, 0.10)',
        'card-hover': '0 2px 6px 0 rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
};
