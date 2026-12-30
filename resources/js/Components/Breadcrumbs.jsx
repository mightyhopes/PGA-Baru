import { Link } from '@inertiajs/react';

export default function Breadcrumbs({ breadcrumbs }) {
    if (!breadcrumbs || breadcrumbs.length <= 1) return null;

    return (
        <nav className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-1 lg:pt-2 pb-2 lg:pb-3 flex items-center flex-wrap gap-2 text-xs font-semibold text-slate-500">
            {breadcrumbs.map((item, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                    <div key={item.name} className="flex items-center gap-2">
                        {idx > 0 && (
                            <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                        )}
                        {item.isClickable ? (
                            <Link 
                                href={route(item.name)}
                                className="hover:text-indigo-600 transition-colors"
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <span className={isLast ? 'text-slate-800 font-bold' : ''}>
                                {item.label}
                            </span>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}
