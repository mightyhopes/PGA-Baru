import React from 'react';

export default function PageContainer({ children, className = '' }) {
    return (
        <div className={`pb-6 lg:pb-8 pt-2 ${className}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                {children}
            </div>
        </div>
    );
}
