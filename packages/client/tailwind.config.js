/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                // Match original indigo-500 (#6366f1) → tailwind's indigo-500 is identical
            },
        },
    },
    plugins: [],
};
