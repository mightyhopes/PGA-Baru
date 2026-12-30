import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

import axios from 'axios';
import { router } from '@inertiajs/react';

// Helper to clean data by replacing comma decimals with dot decimals
const cleanDataCommas = (obj) => {
    if (obj === null || obj === undefined) return obj;
    if (typeof obj === 'string') {
        if (/^-?\d+,\d+$/.test(obj)) {
            return obj.replace(/,/g, '.');
        }
    } else if (Array.isArray(obj)) {
        return obj.map(cleanDataCommas);
    } else if (typeof obj === 'object') {
        if (obj instanceof File || obj instanceof Blob) {
            return obj;
        }
        if (obj instanceof FormData) {
            const newFormData = new FormData();
            for (const [key, val] of obj.entries()) {
                if (typeof val === 'string' && /^-?\d+,\d+$/.test(val)) {
                    newFormData.append(key, val.replace(/,/g, '.'));
                } else {
                    newFormData.append(key, val);
                }
            }
            return newFormData;
        }
        const newObj = {};
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                newObj[key] = cleanDataCommas(obj[key]);
            }
        }
        return newObj;
    }
    return obj;
};

// 1. Intercept Inertia requests
if (typeof window !== 'undefined') {
    router.on('before', (event) => {
        if (event.detail.visit.data) {
            event.detail.visit.data = cleanDataCommas(event.detail.visit.data);
        }
    });
}

// 2. Intercept Axios requests
axios.interceptors.request.use((config) => {
    if (config.data) {
        config.data = cleanDataCommas(config.data);
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Disable mouse wheel scroll from changing number input values
if (typeof window !== 'undefined') {
    document.addEventListener('wheel', function (e) {
        if (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'number') {
            document.activeElement.blur();
        }
    });
}

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
