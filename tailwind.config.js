/** @type {import('tailwindcss').Config} */
module.exports = {

  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './context/**/*.{js,jsx,ts,tsx}'
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: { fontFamily: { display: ['Fredoka_700Bold'], semi: ['Fredoka_500Medium'] } }
  },
  plugins: []
}
