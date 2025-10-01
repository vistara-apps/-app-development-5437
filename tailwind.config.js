/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(142, 76%, 36%)',
        'primary-hover': 'hsl(142, 76%, 30%)',
        accent: 'hsl(217, 91%, 60%)',
        surface: 'hsl(0, 0%, 100%)',
        'surface-alt': 'hsl(0, 0%, 96%)',
        bg: 'hsl(0, 0%, 98%)',
        text: 'hsl(222, 47%, 11%)',
        'text-muted': 'hsl(215, 13%, 50%)',
        border: 'hsl(214, 32%, 91%)',
        success: 'hsl(142, 76%, 36%)',
        warning: 'hsl(38, 92%, 50%)',
        error: 'hsl(0, 84%, 60%)',
      },
      borderRadius: {
        'xs': '4px',
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
      },
      boxShadow: {
        'card': '0 1px 3px hsla(222, 47%, 11%, 0.08), 0 8px 24px hsla(222, 47%, 11%, 0.04)',
        'card-hover': '0 4px 12px hsla(222, 47%, 11%, 0.12), 0 16px 48px hsla(222, 47%, 11%, 0.08)',
        'modal': '0 24px 64px hsla(222, 47%, 11%, 0.16)',
      },
      animation: {
        'slide-up': 'slideUp 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-in': 'fadeIn 0.15s ease',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}