import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,ts,svelte}'],
  plugins: [daisyui],
  daisyui: {
    themes: ['dark'],
  },
};
