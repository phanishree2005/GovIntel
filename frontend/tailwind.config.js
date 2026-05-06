/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        indigo: {
          DEFAULT: '#534AB7',
          50: '#EEEDF9',
          100: '#D8D6F2',
          200: '#B1ADE5',
          300: '#8A84D8',
          400: '#6B62CC',
          500: '#534AB7',
          600: '#433B93',
          700: '#332D6F',
          800: '#221E4B',
          900: '#110F27',
        },
        charcoal: '#1A1A1A',
        cream: '#F5F4F0',
        forest: '#0F6E56',
        terracotta: '#D85A30',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'typing': 'typing 1.2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(16px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        slideDown: { '0%': { transform: 'translateY(-8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        pulseSoft: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
        typing: { '0%, 60%, 100%': { transform: 'translateY(0)' }, '30%': { transform: 'translateY(-6px)' } },
      },
      boxShadow: {
        card: '0 2px 16px rgba(26,26,26,0.08)',
        'card-hover': '0 8px 32px rgba(83,74,183,0.16)',
        glow: '0 0 24px rgba(83,74,183,0.3)',
      },
    },
  },
  plugins: [],
};
