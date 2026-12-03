/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{html,js}',
    './scripts/**/*.js',
    './tailwind.config.js'
  ],
  theme: {
    extend: {
      fontFamily: {
        frances: ['Fraunces', 'serif'],
        urbanist: ['Urbanist', 'sans-serif'],
        hand: ['Handlee', 'cursive']
      },
      screens: {
        xs: '900px'
      }
    }
  },
  plugins: []
};
