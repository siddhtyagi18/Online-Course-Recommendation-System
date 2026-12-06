/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        // Warm parchment -> espresso ink neutrals (replaces default slate)
        slate: {
          50: '#f7f3ea',
          100: '#efe8da',
          200: '#e2d8c4',
          300: '#cbbfa3',
          400: '#ad9d7c',
          500: '#8e7d5c',
          600: '#726348',
          700: '#5a4e3a',
          800: '#3c3428',
          900: '#26211a',
          950: '#16130e',
        },
        // Antique bronze-gold primary accent (replaces default indigo)
        indigo: {
          50: '#faf4e4',
          100: '#f3e6c5',
          200: '#e8d197',
          300: '#d9b463',
          400: '#c99a3b',
          500: '#b4821f',
          600: '#96680f',
          700: '#7a530c',
          800: '#5f400b',
          900: '#43300c',
          950: '#291d06',
        },
        // Royal navy secondary (replaces default blue)
        blue: {
          50: '#eef2f9',
          100: '#d6e0f0',
          200: '#adc0df',
          300: '#7d97c6',
          400: '#4f6ba6',
          500: '#345184',
          600: '#24386a',
          700: '#1b2a50',
          800: '#141e3a',
          900: '#0d1428',
          950: '#070b18',
        },
        // Extra classical tokens for decorative accents
        brass: {
          light: '#e2c785',
          DEFAULT: '#c39a44',
          dark: '#8a5a12',
        },
        oxblood: '#7a1f2b',
        parchment: '#f7f3ea',
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(38, 33, 26, 0.25)',
        glow: '0 0 0 1px rgba(195, 154, 68, 0.35), 0 18px 45px -18px rgba(195, 154, 68, 0.55)',
        brass: '0 12px 40px -16px rgba(150, 104, 15, 0.55)',
      },
      backgroundImage: {
        'parchment-grid':
          'radial-gradient(circle at 1px 1px, rgba(150,104,15,0.14) 1px, transparent 0)',
      },
      backgroundSize: {
        grid: '26px 26px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(26px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-down': {
          '0%': { opacity: '0', transform: 'translateY(-18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-right': {
          '0%': { opacity: '0', transform: 'translateX(-28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-16px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(18px, -22px) scale(1.06)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(30px, -36px) scale(1.12)' },
          '66%': { transform: 'translate(-24px, 22px) scale(0.94)' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        'sheen': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.8s ease both',
        'fade-down': 'fade-down 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-right': 'slide-right 0.65s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scale-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 11s ease-in-out infinite',
        blob: 'blob 18s ease-in-out infinite',
        'gradient-pan': 'gradient-pan 8s ease infinite',
        shimmer: 'shimmer 2.2s infinite',
        marquee: 'marquee 26s linear infinite',
        'spin-slow': 'spin-slow 16s linear infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
        wiggle: 'wiggle 2.6s ease-in-out infinite',
        sheen: 'sheen 3.5s linear infinite',
      },
    },
  },
  plugins: [],
};
