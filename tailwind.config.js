/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#121212',
        card: '#1E1E22',
        border: '#2E2E34',
        primary: '#F59E0B',
        'primary-foreground': '#121212',
        muted: '#A1A1AA',
        success: '#34D399',
      },
    },
  },
  plugins: [],
};
