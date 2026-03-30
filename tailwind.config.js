/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        urban: '#2563EB',
        arch: '#EA580C',
        env: '#16A34A',
        smart: '#7C3AED',
        bg: '#0A0F1E',
        panel: '#111827',
        border: '#1F2937',
      },
    },
  },
  plugins: [],
}
