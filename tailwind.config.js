/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'mine-brown': {
          50: '#f5f0e8',
          100: '#e8dcc8',
          200: '#d4bf9b',
          300: '#b89766',
          400: '#a07b47',
          500: '#8B7355',
          600: '#6b5542',
          700: '#523f34',
          800: '#3D2914',
          900: '#2a1c0d',
          950: '#1a1108',
        },
        'mine-gold': {
          400: '#e5c142',
          500: '#C9A227',
          600: '#a88318',
          700: '#876510',
        },
        'mine-gem': {
          blue: '#1E90FF',
          green: '#50C878',
          red: '#E0115F',
          purple: '#9B59B6',
          cyan: '#00CED1',
        },
        'mine-danger': '#FF4444',
        'mine-success': '#4ADE80',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', '"VT323"', 'monospace'],
      },
      boxShadow: {
        'pixel': '4px 4px 0px rgba(0,0,0,0.5)',
        'pixel-sm': '2px 2px 0px rgba(0,0,0,0.5)',
        'pixel-inset': 'inset 2px 2px 0px rgba(255,255,255,0.2), inset -2px -2px 0px rgba(0,0,0,0.3)',
        'pixel-gold': '0 0 20px rgba(201, 162, 39, 0.6), 4px 4px 0px rgba(0,0,0,0.5)',
      },
      backgroundImage: {
        'wood-pattern': `repeating-linear-gradient(
          90deg,
          #523f34 0px,
          #523f34 2px,
          #3D2914 2px,
          #3D2914 4px
        )`,
        'cave-pattern': `radial-gradient(circle at 20% 30%, rgba(139,115,85,0.15) 0%, transparent 50%),
          radial-gradient(circle at 80% 70%, rgba(61,41,20,0.3) 0%, transparent 50%),
          linear-gradient(180deg, #2a1c0d 0%, #1a1108 100%)`,
        'scanlines': `repeating-linear-gradient(
          0deg,
          rgba(0,0,0,0.1) 0px,
          rgba(0,0,0,0.1) 1px,
          transparent 1px,
          transparent 3px
        )`,
      },
      animation: {
        'blink': 'blink 1s step-start infinite',
        'shake': 'shake 0.3s ease-in-out',
        'float': 'float 2s ease-in-out infinite',
        'glow': 'glow 1.5s ease-in-out infinite',
        'pixel-enter': 'pixelEnter 0.3s ease-out',
        'bounce-soft': 'bounceSoft 0.6s ease-in-out',
      },
      keyframes: {
        blink: {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(201, 162, 39, 0.4)' },
          '50%': { boxShadow: '0 0 25px rgba(201, 162, 39, 0.8)' },
        },
        pixelEnter: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
};
