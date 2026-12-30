import React from 'react';
import { Link } from '@inertiajs/react';

export default function SimplePagination({ currentPage, totalPages, onPageChange, totalItems, lastPage, links }) {
    // If links is provided, it's server-side pagination
    if (links) {
        const finalTotalPages = lastPage || (links.length > 2 ? links.length - 2 : 1);
        if (finalTotalPages <= 1) return null;

        const prevLink = links[0]?.url;
        const nextLink = links[links.length - 1]?.url;

        return (
            <div className="flex items-center justify-between border-t border-slate-200/60 px-6 py-4">
                <span className="text-sm text-slate-600 font-medium">
                    Menampilkan <span className="font-semibold text-slate-900">{currentPage || '?'}</span> dari <span className="font-semibold text-slate-900">{finalTotalPages}</span> halaman
                </span>
                <div className="flex items-center gap-1.5">
                    {links.map((link, idx) => {
                        const isPrev = link.label.includes('Previous');
                        const isNext = link.label.includes('Next');
                        const isNumber = !isPrev && !isNext;

                        if (isPrev) {
                            return (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    preserveState
                                    disabled={!link.url}
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-medium transition-all ${
                                        link.url ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm' : 'border-slate-100 bg-slate-50 text-slate-300 pointer-events-none'
                                    }`}
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                    </svg>
                                </Link>
                            );
                        }
                        
                        if (isNext) {
                            return (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    preserveState
                                    disabled={!link.url}
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-medium transition-all ${
                                        link.url ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm' : 'border-slate-100 bg-slate-50 text-slate-300 pointer-events-none'
                                    }`}
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                    </svg>
                                </Link>
                            );
                        }

                        // Number buttons
                        return (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveState
                                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-semibold transition-all ${
                                    link.active
                                        ? 'border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-200'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-sm'
                                } ${!link.url && !link.active ? 'opacity-50 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        );
                    })}
                </div>
            </div>
        );
    }

    // Client-side pagination
    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between border-t border-slate-200/60 px-5 py-3">
            <span className="text-xs text-slate-500">
                Menampilkan halaman {currentPage} dari {totalPages} ({totalItems} total)
            </span>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <div className="flex h-8 min-w-[2rem] items-center justify-center rounded-lg bg-slate-100 px-2 text-xs font-semibold text-slate-700">
                    {currentPage}
                </div>
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
