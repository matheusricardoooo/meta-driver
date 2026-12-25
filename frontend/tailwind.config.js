/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        graphite: {
          DEFAULT: '#17191D',
          900: '#17191D',
          800: '#22252B',
          700: '#2E323A',
          600: '#474C57',
          500: '#646A77',
          400: '#8E95A3',
        },
        brand: {
          DEFAULT: '#F5B928',
          hover: '#E0A61B',
          active: '#CA9314',
          soft: '#FEF7E3',
          border: '#F7D47A',
        },
        canvas: '#F1F2F4',
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 25, 29, 0.04), 0 4px 16px rgba(23, 25, 29, 0.04)',
        'card-hover': '0 4px 20px rgba(23, 25, 29, 0.08)',
      },
    },
  },
  plugins: [],
};
