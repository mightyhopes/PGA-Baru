import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                pga: {
                    blue: '#01359a', // Primary Blue
                    gray: '#97a3ac', // Primary Gray
                    'blue-hover': '#012873',
                    'gray-light': '#eef1f4',
                }
            },
        },
    },

    plugins: [forms],
};
