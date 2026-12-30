import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

// Icons for Sidebar
function IconTruck({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25v5.25a.75.75 0 0 1-.75.75h-9a.75.75 0 0 1-.75-.75v-5.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 .75.75Z" />
        </svg>
    );
}

function IconPlus({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

function IconHome({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
    );
}

function IconBeaker({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" />
        </svg>
    );
}

function IconDocument({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    );
}

function IconSparkles({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09l2.846.813-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
        </svg>
    );
}

function IconCube({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
    );
}

function IconClock({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
    );
}

function IconUsers({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
    );
}

function IconDatabase({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
        </svg>
    );
}

function IconBuilding({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
        </svg>
    );
}

function IconClipboardCheck({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75" />
        </svg>
    );
}

function IconSwatch({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z" />
        </svg>
    );
}

function IconShoppingCart({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
        </svg>
    );
}

function IconShieldCheck({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
        </svg>
    );
}

function IconBell({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>
    );
}

function IconArchive({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
    );
}

function IconClipboardDocumentCheck({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3l1.5 1.5 3-3.75" />
        </svg>
    );
}

function IconDocumentPlus({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3h-6m-1.5-6H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    );
}

function IconClipboardList({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm0 5.25h.007v.008H3.75V12Zm0 5.25h.007v.008H3.75v-.008Z" />
        </svg>
    );
}

function IconChartBar({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
        </svg>
    );
}

function IconOperations({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
        </svg>
    );
}

function IconArrowUpTray({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
    );
}

function IconArrowDownTray({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
    );
}

function IconBuildingStorefront({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36a.75.75 0 0 1-.741-.637l-1.5-9A.75.75 0 0 1 .86 10.5H23.14a.75.75 0 0 1 .74.863l-1.5 9a.75.75 0 0 1-.74.637H13.5ZM9 9.75a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm0 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0Zm0 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z" />
        </svg>
    );
}

function IconWrenchScrewdriver({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l5.654-4.654m0 0a3.498 3.498 0 01-.01-4.945l5.882-5.882a3.5 3.5 0 014.95 4.95l-5.88 5.88a3.498 3.498 0 01-4.945-.01Z" />
        </svg>
    );
}

function IconArrowsRightLeft({ className = 'w-5 h-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12m-4.5 4.5h18m-6-13.5L21 7.5m0 0L16.5 12M21 7.5H3" />
        </svg>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [desktopCollapsed, setDesktopCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sidebarCollapsed') === 'true';
        }
        return false;
    });

    const toggleDesktopSidebar = () => {
        setDesktopCollapsed(prev => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                localStorage.setItem('sidebarCollapsed', String(next));
            }
            return next;
        });
    };
    
    // Close sidebar when navigating on mobile
    useEffect(() => {
        return () => setSidebarOpen(false);
    }, [usePage().url]);

    const currentRoute = route().current();
    
    const routeMetadata = {
        'dashboard': { label: 'Portal Utama', parent: null, bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'profile.edit': { label: 'Profil Saya', parent: 'dashboard', bg: 'bg-gradient-to-br from-slate-50 via-white to-blue-50/30', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'users.index': { label: 'Manajemen Pengguna', parent: 'dashboard', bg: 'bg-gradient-to-br from-slate-50 via-white to-blue-50/30', roles: ['super_admin'] },
        'users.create': { label: 'Tambah Pengguna', parent: 'users.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-blue-50/30', roles: ['super_admin'] },
        'users.edit': { label: 'Edit Pengguna', parent: 'users.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-blue-50/30', roles: ['super_admin'] },
        'users.show': { label: 'Detail Pengguna', parent: 'users.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-blue-50/30', roles: ['super_admin'] },
        
        'warehouse.dashboard': { label: 'Dashboard Analitik', parent: 'dashboard', bg: 'bg-slate-200', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.operations': { label: 'Pusat Operasional', parent: 'warehouse.dashboard', bg: 'bg-slate-200', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.spk.index': { label: 'Daftar SPK Aktif', parent: 'warehouse.operations', bg: 'bg-slate-200', roles: ['super_admin', 'atasan'] },
        'warehouse.stocks.index': { label: 'Daftar Stok', parent: 'warehouse.dashboard', bg: 'bg-gradient-to-br from-pga-gray/10 to-white', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        
        'warehouse.outgoing-orders.index': { label: 'Penerimaan PO Supplier', parent: 'warehouse.operations', bg: 'bg-gradient-to-br from-slate-50 via-white to-sky-50/30', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.material-receipts.index': { label: 'Bahan Masuk', parent: 'warehouse.operations', bg: 'bg-gradient-to-br from-pga-gray/10 to-white', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.material-receipts.create-po-keluar': { label: 'Input Bahan Gudang', parent: 'warehouse.operations', bg: 'bg-gradient-to-br from-slate-50 via-white to-sky-50/30', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.material-receipts.create': { label: 'Input Manual', parent: 'warehouse.material-receipts.create-po-keluar', bg: 'bg-gradient-to-br from-slate-50 via-white to-sky-50/30', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.material-receipts.edit': { label: 'Edit Bahan Masuk', parent: 'warehouse.material-receipts.index', bg: 'bg-pga-gray/10', roles: ['super_admin'] },
        
        'warehouse.logistic-usages.create': { label: 'Pemakaian Logistik', parent: 'warehouse.operations', bg: 'bg-gradient-to-br from-slate-50 via-white to-orange-50/30', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        
        'warehouse.dyeing-orders.receive.create': { label: 'Proses Terima Celup', parent: 'po.dyeing-orders.index', bg: 'bg-slate-200', roles: ['super_admin', 'admin_gudang', 'atasan'] },        
        'po.outgoing-orders.index': { label: 'Daftar PO Supplier', parent: 'dashboard', bg: 'bg-slate-200', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.outgoing-orders.create': { label: 'Input PO Supplier', parent: 'po.outgoing-orders.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-sky-50/30', roles: ['super_admin', 'admin_po', 'atasan'] },
        'po.outgoing-orders.show': { label: 'Detail PO Supplier', parent: 'po.outgoing-orders.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-amber-50/20', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.outgoing-orders.edit': { label: 'Edit PO Supplier', parent: 'po.outgoing-orders.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-amber-50/30', roles: ['super_admin', 'admin_po', 'atasan'] },

        'po.dyeing-orders.index': { label: 'Arsip PO Celup', parent: 'dashboard', bg: 'bg-slate-200', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.dyeing-orders.create': { label: 'Kirim Maklon Celup', parent: 'po.dyeing-orders.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-sky-50/30', roles: ['super_admin', 'admin_po', 'atasan'] },
        'po.dyeing-orders.show': { label: 'Detail PO Celup', parent: 'po.dyeing-orders.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-amber-50/20', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.dyeing-orders.edit': { label: 'Edit PO Celup', parent: 'po.dyeing-orders.index', bg: 'bg-gradient-to-br from-slate-50 via-white to-amber-50/30', roles: ['super_admin', 'admin_po', 'atasan'] },
        
        'warehouse.stock-movements.index': { label: 'Riwayat Mutasi', parent: 'warehouse.operations', bg: 'bg-slate-200', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        
        'warehouse.suppliers.index': { label: 'Supplier / PT Celup', parent: 'warehouse.dashboard', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.suppliers.create': { label: 'Tambah Supplier', parent: 'warehouse.suppliers.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.suppliers.edit': { label: 'Edit Supplier', parent: 'warehouse.suppliers.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        
        'warehouse.materials.index': { label: 'Material Bahan', parent: 'warehouse.dashboard', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.materials.create': { label: 'Tambah Material', parent: 'warehouse.materials.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        'warehouse.materials.edit': { label: 'Edit Material', parent: 'warehouse.materials.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_gudang', 'atasan'] },
        
        'po.orders.index': { label: 'Daftar PO Buyer', parent: 'dashboard', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'atasan'] },
        'po.orders.create': { label: 'Input PO Buyer', parent: 'po.orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'atasan'] },
        'po.orders.show': { label: 'Detail PO', parent: 'po.orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.orders.edit': { label: 'Edit PO', parent: 'po.orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'atasan'] },
        
        'po.delivery-orders.index': { label: 'Pengiriman', parent: 'dashboard', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.delivery-orders.create': { label: 'Buat Surat Jalan', parent: 'po.delivery-orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.delivery-orders.show': { label: 'Detail Surat Jalan', parent: 'po.delivery-orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.delivery-orders.edit': { label: 'Edit Surat Jalan', parent: 'po.delivery-orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },
        'po.delivery-orders.print': { label: 'Cetak Surat Jalan', parent: 'po.delivery-orders.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'admin_po', 'admin_gudang', 'atasan', 'produksi'] },

        'approvals.index': { label: 'Persetujuan Dokumen', parent: 'dashboard', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan'] },
        'approvals.show': { label: 'Detail Persetujuan', parent: 'approvals.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan'] },
        
        'buyers.index': { label: 'Daftar Buyer', parent: 'dashboard', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po'] },
        'buyers.create': { label: 'Tambah Buyer', parent: 'buyers.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po'] },
        'buyers.edit': { label: 'Edit Buyer', parent: 'buyers.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po'] },
        
        'products.index': { label: 'Daftar Produk', parent: 'dashboard', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po'] },
        'products.create': { label: 'Tambah Produk', parent: 'products.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po'] },
        'products.edit': { label: 'Edit Produk', parent: 'products.index', bg: 'bg-pga-gray/10', roles: ['super_admin', 'admin_po'] },

        'production.dashboard': { label: 'Dashboard Produksi', parent: 'dashboard', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan', 'produksi', 'admin_po'] },
        'production.index': { label: 'Antrean Pekerjaan', parent: 'production.dashboard', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan', 'produksi', 'admin_po'] },
        'production.show': { label: 'Detail Produksi', parent: 'production.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan', 'produksi', 'admin_po'] },

        'samples.index': { label: 'Daftar Sampel', parent: 'dashboard', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan', 'produksi', 'admin_po'] },
        'samples.create': { label: 'Buat Request Sampel', parent: 'samples.index', bg: 'bg-slate-50/50', roles: ['super_admin', 'atasan', 'admin_po'] },
        'finance.dashboard': { label: 'Dashboard Finansial', parent: 'dashboard', bg: 'bg-indigo-50/20', roles: ['super_admin', 'finance', 'atasan'] },
        'finance.transactions.index': { label: 'Buku Kas (Ledger)', parent: 'finance.dashboard', bg: 'bg-indigo-50/20', roles: ['super_admin', 'finance', 'atasan'] },
        'finance.invoices.index': { label: 'Rekap Invoice', parent: 'finance.dashboard', bg: 'bg-indigo-50/20', roles: ['super_admin', 'finance', 'atasan'] },
        'finance.dyeing-orders.index': { label: 'Rekap Tagihan Celup', parent: 'finance.dashboard', bg: 'bg-indigo-50/20', roles: ['super_admin', 'finance', 'atasan'] },
        'finance.dyeing-orders.show': { label: 'Detail PO Celup', parent: 'finance.dyeing-orders.index', bg: 'bg-indigo-50/20', roles: ['super_admin', 'finance', 'atasan'] },
    };

    const getBreadcrumbs = () => {
        if (!currentRoute) return [];
        
        const list = [];
        let current = currentRoute;
        
        while (current) {
            const meta = routeMetadata[current];
            if (!meta) break;
            
            let parent = meta.parent;
            // Adjust parent for non-super_admin users who cannot access portal dashboard
            // Based on routeMetadata roles, dashboard is accessible to everyone, 
            // but we keep this visual override for certain roles if preferred.
            if (!['super_admin', 'atasan'].includes(user.role) && current === 'warehouse.dashboard') {
                parent = null;
            }
            if (!['super_admin', 'atasan'].includes(user.role) && current === 'po.orders.index') {
                parent = null; // Admin PO doesn't logically start from Dashboard in sidebar
            }
            
            const hasAccess = meta.roles.includes(user.role);
            const isClickableRoute = hasAccess && !['po.outgoing-orders.show', 'po.outgoing-orders.edit', 'po.dyeing-orders.show', 'po.dyeing-orders.edit', 'warehouse.material-receipts.edit', 'po.orders.show', 'po.orders.edit', 'users.edit', 'users.show', 'profile.edit', 'po.delivery-orders.show', 'po.delivery-orders.edit', 'approvals.show', 'production.show'].includes(current) && current !== currentRoute;

            list.unshift({
                name: current,
                label: meta.label,
                isClickable: isClickableRoute,
            });
            
            current = parent;
        }
        
        return list;
    };

    const breadcrumbs = getBreadcrumbs();
    const activeBgClass = 'bg-white';

    const navigation = [];

    const isSuperAdmin = user.role === 'super_admin';
    const isAtasan = user.role === 'atasan';
    const useModuleNav = isSuperAdmin || isAtasan;

    const determineModule = () => {
        if (route().current('warehouse.*')) return 'warehouse';
        if (route().current('production.*')) return 'production';
        if (route().current('finance.*')) return 'finance';
        if (route().current('users.*') || route().current('profile.*')) return 'users';
        if (route().current('dashboard')) return 'dashboard';
        
        const isShared = route().current('po.delivery-orders.*') || route().current('po.dyeing-orders.*') || route().current('samples.*');
        if (isShared && typeof window !== 'undefined') {
            const stored = sessionStorage.getItem('activeModule');
            if (stored === 'warehouse' || stored === 'po' || stored === 'production' || stored === 'finance') return stored;
        }
        
        if (route().current('po.*') || route().current('approvals.*') || route().current('buyers.*') || route().current('products.*') || route().current('samples.*')) return 'po';
        return 'dashboard';
    };

    const [activeModule, setActiveModule] = useState(() => determineModule());

    useEffect(() => {
        const newModule = determineModule();
        setActiveModule(newModule);
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('activeModule', newModule);
        }
    }, [route().current()]);

    const isSharedRoute = route().current('po.delivery-orders.*') || route().current('po.dyeing-orders.*');
    const isSamplesRoute = route().current('samples.*');
    const inWarehouse = route().current('warehouse.*') || (isSharedRoute && activeModule === 'warehouse');
    const inPO = (route().current('po.*') || route().current('approvals.*') || route().current('buyers.*') || route().current('products.*') || (isSamplesRoute && activeModule === 'po')) && (!isSharedRoute || activeModule !== 'warehouse');
    const inProduction = route().current('production.*') || (isSamplesRoute && activeModule === 'production');
    const inFinance = route().current('finance.*');
    const inUsers = route().current('users.*') || route().current('profile.*');

    const showWarehouseNav = !useModuleNav || inWarehouse;
    const showPONav = !useModuleNav || inPO;
    const showProductionNav = !useModuleNav || inProduction;
    const showFinanceNav = !useModuleNav || inFinance;
    const showUsersNav = !isSuperAdmin || inUsers; // User module is super admin only anyway, but keeping pattern

    if (useModuleNav) {
        navigation.push({
            group: 'MENU UTAMA',
            items: [
                { name: 'Portal Utama', href: route('dashboard'), icon: IconHome, active: route().current('dashboard') },
            ]
        });
    }

    const isWarehouseUser = ['super_admin', 'admin_gudang', 'atasan'].includes(user.role);
    
    if (isWarehouseUser && showWarehouseNav) {
        navigation.push({
            group: 'GUDANG',
            items: [
                { name: 'Dashboard Analitik', href: route('warehouse.dashboard'), icon: IconChartBar, active: route().current('warehouse.dashboard') },
                { name: 'Pusat Operasional', href: route('warehouse.operations'), icon: IconOperations, active: route().current('warehouse.operations') },
                { name: 'Keluarkan Bahan SPK', href: route('production.index'), icon: IconArrowUpTray, active: route().current('production.*') },
            ]
        });
        navigation.push({
            group: 'STOK & MUTASI',
            items: [
                { name: 'Daftar Stok', href: route('warehouse.stocks.index'), icon: IconCube, active: route().current('warehouse.stocks.*') },
                { name: 'Daftar Bahan Masuk', href: route('warehouse.material-receipts.index'), icon: IconArrowDownTray, active: route().current('warehouse.material-receipts.index') },
                { name: 'Penerimaan PO Supplier', href: route('warehouse.outgoing-orders.index'), icon: IconBuildingStorefront, active: route().current('warehouse.outgoing-orders.*') || route().current('warehouse.material-receipts.create-po-keluar') || route().current('warehouse.material-receipts.create') },
                { name: 'Pemakaian Logistik', href: route('warehouse.logistic-usages.create'), icon: IconWrenchScrewdriver, active: route().current('warehouse.logistic-usages.*') },
                { name: 'Riwayat Mutasi', href: route('warehouse.stock-movements.index'), icon: IconArrowsRightLeft, active: route().current('warehouse.stock-movements.*') },
                { name: 'Pengiriman (Surat Jalan)', href: route('po.delivery-orders.index'), icon: IconTruck, active: route().current('po.delivery-orders.*') },
                { name: 'Kelola PO Celup', href: route('po.dyeing-orders.index'), icon: IconBeaker, active: route().current('po.dyeing-orders.*') },
            ]
        });
    }

    const canManageMaster = ['super_admin', 'admin_gudang', 'atasan'].includes(user.role);
    if (canManageMaster && showWarehouseNav) {
        navigation.push({
            group: 'DATA MASTER',
            items: [
                { name: 'Supplier / PT Celup', href: route('warehouse.suppliers.index'), icon: IconBuilding, active: route().current('warehouse.suppliers.*') },
                { name: 'Material Bahan', href: route('warehouse.materials.index'), icon: IconDatabase, active: route().current('warehouse.materials.*') },
            ]
        });
    }

    const canAccessPO = ['super_admin', 'admin_po', 'atasan'].includes(user.role);
    if (canAccessPO && showPONav) {
        navigation.push({
            group: 'PURCHASE ORDER',
            items: [
                { name: 'Daftar PO', href: route('po.orders.index'), icon: IconShoppingCart, active: (route().current('po.orders.*') && !route().current('po.orders.create')) || route().current('po.outgoing-orders.*') || route().current('po.dyeing-orders.*') },
                { name: 'Input PO Buyer', href: route('po.orders.create'), icon: IconDocumentPlus, active: route().current('po.orders.create') },
                { name: 'Buat Request Sampel', href: route('samples.create'), icon: IconSwatch, active: route().current('samples.create') },
                { name: 'Daftar Request Sampel', href: route('samples.index'), icon: IconClipboardList, active: route().current('samples.*') && !route().current('samples.create') },
                { name: 'Pengiriman (Surat Jalan)', href: route('po.delivery-orders.index'), icon: IconTruck, active: route().current('po.delivery-orders.*') },
            ]
        });
    }

    const canAccessProduction = ['super_admin', 'atasan', 'produksi', 'admin_po'].includes(user.role);
    if (canAccessProduction && showProductionNav) {
        const productionItems = [];
        if (user.role !== 'admin_po') {
            productionItems.push(
                { name: 'Dashboard Produksi', href: route('production.dashboard'), icon: IconHome, active: route().current('production.dashboard') },
            );
        }
        productionItems.push(
            { name: 'Antrean Pekerjaan', href: route('production.index'), icon: IconCube, active: route().current('production.index') || route().current('production.show') },
        );
        if (user.role !== 'admin_po') {
            productionItems.push(
                { name: 'Daftar Request Sampel', href: route('samples.index'), icon: IconDocument, active: route().current('samples.*') }
            );
        }
        navigation.push({
            group: 'PRODUKSI',
            items: productionItems
        });
    }

    const canAccessApproval = ['super_admin', 'atasan'].includes(user.role);
    if (canAccessApproval && showPONav) {
        const approvalItems = [
            { name: 'Menunggu ACC', href: route('approvals.index'), icon: IconShieldCheck, active: route().current('approvals.*') },
        ];



        navigation.push({
            group: 'PERSETUJUAN',
            items: approvalItems
        });
    }

    const canManagePOMaster = ['super_admin', 'admin_po', 'atasan'].includes(user.role);
    if (canManagePOMaster && showPONav) {
        navigation.push({
            group: 'DATA MASTER (PO)',
            items: [
                { name: 'Daftar Buyer', href: route('buyers.index'), icon: IconUsers, active: route().current('buyers.*') },
                { name: 'Daftar Produk', href: route('products.index'), icon: IconCube, active: route().current('products.*') },
            ]
        });
    }

    const isFinanceUser = ['super_admin', 'finance', 'atasan'].includes(user.role);
    if (isFinanceUser && showFinanceNav) {
        navigation.push({
            group: 'FINANCE',
            items: [
                { name: 'Dashboard Finansial', href: route('finance.dashboard'), icon: IconHome, active: route().current('finance.dashboard') },
                { name: 'Buku Kas (Ledger)', href: route('finance.transactions.index'), icon: IconClipboardCheck, active: route().current('finance.transactions.index') },
                { name: 'Rekap Invoice', href: route('finance.invoices.index'), icon: IconDocument, active: route().current('finance.invoices.index') },
                { name: 'Tagihan', href: route('finance.dyeing-orders.index'), icon: IconDocument, active: route().current('finance.dyeing-orders.*') },
            ]
        });
    }

    if (isSuperAdmin && showUsersNav) {
        navigation.push({
            group: 'PENGATURAN',
            items: [
                { name: 'Manajemen Pengguna', href: route('users.index'), icon: IconUsers, active: route().current('users.*') },
            ]
        });
    }

    return (
        <div className="h-screen overflow-hidden bg-slate-50/50 flex">
            {/* ─── Mobile Sidebar Overlay ─── */}
            <div 
                className={`fixed inset-0 z-40 bg-slate-900/80 backdrop-blur-sm transition-opacity lg:hidden ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* ─── Dark Sidebar ─── */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 bg-slate-900 text-slate-300 shadow-2xl flex flex-col transition-all duration-300 ease-in-out relative lg:static ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                } ${
                    desktopCollapsed ? 'lg:w-20' : 'lg:w-64'
                } w-64`}
            >
                {/* Seamless Semi-Circle Header Tab Toggle Button */}
                <button 
                    onClick={toggleDesktopSidebar} 
                    className="hidden lg:flex absolute top-3.5 -right-3.5 z-50 h-9 w-3.5 items-center justify-center rounded-r-full bg-slate-900 text-slate-400 transition-all duration-200 hover:text-white hover:w-4.5 cursor-pointer group"
                    style={{
                        boxShadow: '4px 0 6px -1px rgba(0, 0, 0, 0.1), 2px 0 4px -1px rgba(0, 0, 0, 0.06)'
                    }}
                    title={desktopCollapsed ? "Buka Sidebar (Expand)" : "Tutup Sidebar (Collapse)"}
                >
                    <svg className={`w-3.5 h-3.5 transition-transform duration-300 ${desktopCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>

                {/* Sidebar Header */}
                <div className={`flex h-16 shrink-0 items-center bg-slate-900 transition-all ${
                    desktopCollapsed ? 'justify-center px-2' : 'justify-between px-5'
                }`}>
                    <Link href="/" className="flex items-center gap-3 min-w-0 overflow-hidden">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white p-0.5 shadow-md ring-2 ring-white/10 shrink-0 transition-transform hover:scale-105">
                            <img src="/logo pga.svg" alt="Logo PGA" className="h-8 w-8 object-contain rounded-full" />
                        </div>
                        <span className={`text-base font-extrabold text-white tracking-tight whitespace-nowrap transition-all duration-200 ${
                            desktopCollapsed ? 'lg:hidden' : 'block'
                        }`}>
                            PGA System
                        </span>
                    </Link>

                    {/* Mobile Close Button */}
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Sidebar Menu */}
                <div className="flex-1 overflow-y-auto px-3 py-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {navigation.map((group, i) => (
                        <div key={i} className="mb-6 last:mb-0">
                            {desktopCollapsed ? (
                                <div className="hidden lg:block my-3 border-t border-slate-800/80" title={group.group} />
                            ) : null}
                            <h3 className={`px-3 mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap ${
                                desktopCollapsed ? 'lg:hidden' : 'block'
                            }`}>
                                {group.group}
                            </h3>
                            <div className="space-y-1.5">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            title={item.name}
                                            className={`group flex items-center rounded-xl text-sm font-medium transition-all duration-200 ${
                                                desktopCollapsed 
                                                    ? 'lg:justify-center lg:w-11 lg:h-11 lg:mx-auto lg:p-0 px-3 py-2.5 gap-3' 
                                                    : 'px-3.5 py-2.5 gap-3'
                                            } ${
                                                item.active
                                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/30 font-semibold'
                                                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 hover:shadow-sm'
                                            }`}
                                        >
                                            <Icon className={`w-5 h-5 shrink-0 transition-all duration-200 group-hover:scale-110 ${item.active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
                                            <span className={`whitespace-nowrap transition-opacity duration-200 ${
                                                desktopCollapsed ? 'lg:hidden' : 'block'
                                            }`}>
                                                {item.name}
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Sidebar User Profile (Bottom) */}
                <div className="shrink-0 border-t border-slate-800/80 bg-slate-950/60 p-3">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button className={`flex w-full items-center rounded-xl hover:bg-slate-800/80 transition-colors ${
                                desktopCollapsed ? 'lg:justify-center lg:p-1 p-2 gap-x-3' : 'p-2 gap-x-3'
                            }`} title={user.name}>
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white font-extrabold shadow-md ring-2 ring-white/10">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className={`flex flex-1 flex-col items-start text-left ${
                                    desktopCollapsed ? 'lg:hidden' : 'flex'
                                }`}>
                                    <span className="text-sm font-semibold text-slate-200 line-clamp-1" aria-hidden="true">
                                        {user.name}
                                    </span>
                                    <span className="text-xs text-slate-400 line-clamp-1 capitalize">{user.role}</span>
                                </div>
                                <svg className={`h-4 w-4 shrink-0 text-slate-500 ${
                                    desktopCollapsed ? 'lg:hidden' : 'block'
                                }`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content align="left" position="top" contentClasses="py-1 bg-slate-800 border border-slate-700 shadow-2xl">
                            <div className="block px-4 py-2 text-xs text-slate-400 border-b border-slate-700/50">
                                Menu Akun
                            </div>
                            <Dropdown.Link href={route('profile.edit')} className="!text-slate-200 hover:!bg-slate-700 focus:!bg-slate-700">Profile Settings</Dropdown.Link>
                            <Dropdown.Link href={route('logout')} method="post" as="button" className="!text-rose-400 hover:!bg-slate-700 focus:!bg-slate-700">
                                Log out
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </aside>

            {/* ─── Main Content ─── */}
            <div className="flex flex-1 flex-col overflow-hidden relative">
                {/* Floating Mobile Menu Button */}
                <div className="lg:hidden absolute top-4 left-4 z-30">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-slate-600 shadow-md ring-1 ring-slate-200/60 hover:bg-white hover:text-indigo-600 hover:shadow-lg transition-all"
                        aria-label="Open sidebar"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                        </svg>
                    </button>
                </div>

                {/* Floating Notification Bell (Top Right) */}
                <div className="absolute top-4 right-4 z-30 flex items-center gap-3">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-slate-600 shadow-md ring-1 ring-slate-200/60 hover:bg-white hover:text-indigo-600 hover:shadow-lg transition-all">
                                <IconBell className="h-6 w-6" />
                                {usePage().props.auth.notifications?.length > 0 && (
                                    <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                                    </span>
                                )}
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content align="right" width="80" contentClasses="py-1 bg-white border border-slate-200 shadow-2xl w-80">
                            <div className="block px-4 py-3 text-sm font-bold text-slate-800 border-b border-slate-100 flex justify-between items-center">
                                <span>Notifikasi</span>
                                {usePage().props.auth.notifications?.length > 0 && (
                                    <span className="bg-rose-100 text-rose-600 text-xs px-2 py-0.5 rounded-full">{usePage().props.auth.notifications.length} Baru</span>
                                )}
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {(!usePage().props.auth.notifications || usePage().props.auth.notifications.length === 0) ? (
                                    <div className="px-4 py-6 text-center text-sm text-slate-500">
                                        Tidak ada notifikasi baru.
                                    </div>
                                ) : (
                                    usePage().props.auth.notifications.map((notif) => (
                                        <button
                                            key={notif.id}
                                            onClick={() => {
                                                router.post(route('notifications.markAsRead', notif.id), {}, {
                                                    preserveScroll: true,
                                                    onSuccess: () => {
                                                        if (notif.data.url) router.visit(notif.data.url);
                                                    }
                                                });
                                            }}
                                            className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-50 transition-colors"
                                        >
                                            <p className="text-sm font-semibold text-slate-800">{notif.data.title}</p>
                                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{notif.data.message}</p>
                                            <p className="text-[10px] font-medium text-indigo-500 mt-2">{new Date(notif.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit'})}</p>
                                        </button>
                                    ))
                                )}
                            </div>
                            {usePage().props.auth.notifications?.length > 0 && (
                                <div className="border-t border-slate-100">
                                    <button
                                        onClick={() => router.post(route('notifications.markAllAsRead'), {}, { preserveScroll: true })}
                                        className="w-full block px-4 py-2 text-center text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
                                    >
                                        Tandai Semua Sudah Dibaca
                                    </button>
                                </div>
                            )}
                        </Dropdown.Content>
                    </Dropdown>
                </div>

                <main className={`flex-1 overflow-y-auto ${activeBgClass} [&>div]:pt-20 lg:[&>div]:pt-8`}>
                    {/* Render standard header if passed (for compatibility) */}
                    {header && (
                        <div className="lg:hidden px-4 pb-2">
                            <div className="text-xl font-semibold leading-tight text-slate-800">
                                {header}
                            </div>
                        </div>
                    )}
                    
                    <section className={`flex flex-col min-h-full ${breadcrumbs.length > 1 ? 'pt-16 lg:pt-4' : 'pt-20 lg:pt-8'}`}>
                        {/* Breadcrumbs */}
                        <Breadcrumbs breadcrumbs={breadcrumbs} />

                        <div className="flex-1">
                            {children}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}
