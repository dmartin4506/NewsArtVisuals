/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#050508',
        'dark-panel': '#0a0a12',
        'ethereal': {
          rose: '#ff6b9d',
          amber: '#ffa726',
          indigo: '#5c6bc0',
          cyan: '#26c6da',
          lavender: '#b39ddb',
          teal: '#80cbc4',
          purple: '#7e57c2',
        },
      },
      fontFamily: {
        'display': ['Cormorant Garamond', 'serif'],
        'body': ['Outfit', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'aurora': 'aurora 8s ease infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      backdropBlur: {
        'xs': '2px',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-ethereal': 'linear-gradient(135deg, #ff6b9d, #b39ddb, #26c6da)',
      },
    },
  },
  plugins: [],
}
