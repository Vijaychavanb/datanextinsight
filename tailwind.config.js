/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./views/**/*.{ejs,html,js}",
    "./public/**/*.{html,js}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        secondary: '#1e40af',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    }
  },
  plugins: [],
  safelist: [
    // Add any dynamic classes that Tailwind should always include
    'line-clamp-2',
    'line-clamp-3',
    'bg-white',
    'bg-opacity-20',
    'bg-opacity-30',
  ]
}
