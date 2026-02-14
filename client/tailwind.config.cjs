/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                prime: '#0f172a', // Slate 900
                accent: '#06b6d4', // Cyan 500
                neon: '#22d3ee', // Cyan 400
                glass: 'rgba(255, 255, 255, 0.1)',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                poppins: ['Poppins', 'sans-serif'],
                inter: ['Inter', 'sans-serif'],
            },
            animation: {
                'glow': 'glow 2s ease-in-out infinite alternate',
            },
            keyframes: {
                glow: {
                    '0%': { boxShadow: '0 0 5px #22d3ee' },
                    '100%': { boxShadow: '0 0 20px #22d3ee, 0 0 10px #06b6d4' },
                },
            },
        },
    },
    plugins: [],
}
