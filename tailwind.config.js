/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(220 20% 10%)',
        accent: 'hsl(150 65% 50%)',
        primary: 'hsl(220 89.8% 52.4%)',
        surface: 'hsl(220 20% 14%)',
        'text-primary': 'hsl(220 10% 95%)',
        'text-secondary': 'hsl(220 10% 80%)',
      },
      borderRadius: {
        'lg': '16px',
        'md': '10px',
        'sm': '6px',
      },
      spacing: {
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      },
      boxShadow: {
        'card': '0 4px 12px hsla(0, 0%, 0%, 0.1)',
      },
    },
  },
  plugins: [],
}