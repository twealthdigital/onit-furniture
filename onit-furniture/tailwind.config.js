/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#2f1d10',
        muted: '#7d5f4a',
      },
      boxShadow: {
        glass: '0 12px 40px -12px rgba(47, 29, 16, 0.35)',
      },
      keyframes: {
        drop: {
          '0%': { opacity: '0', transform: 'translateY(-18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'translateY(-6px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        slide: {
          '0%': { opacity: '0', transform: 'translateX(-28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'cart-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.28)' },
          '100%': { transform: 'scale(1)' },
        },
        'cart-ring': {
          '0%': { strokeDashoffset: '283' },
          '100%': { strokeDashoffset: '0' },
        },
        settle: {
          '0%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        drop: 'drop 0.8s cubic-bezier(0.22, 1, 0.36, 1) both',
        pop: 'pop 0.18s ease-out both',
        slide: 'slide 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        rise: 'rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        'cart-pop': 'cart-pop 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'cart-ring': 'cart-ring 1s cubic-bezier(0.65, 0, 0.35, 1) forwards',
        settle: 'settle 2.4s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
}
