import React from 'react';

const TAILWIND_SAFELIST = [
    'from-blue-600', 'to-indigo-700',
    'from-indigo-600', 'to-purple-700',
    'from-purple-600', 'to-purple-700',
    'from-rose-600'
];

export default function PageHeader({ title, description, icon: Icon, colorFrom = 'from-blue-600', colorTo = 'to-indigo-700', children }) {
    return (
        <div className={`mb-8 rounded-2xl bg-gradient-to-r ${colorFrom} ${colorTo} p-6 sm:p-8 shadow-lg relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            {/* Background Blur Ornaments */}
            <div className="pointer-events-none absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
            <div className="pointer-events-none absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
            
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                    {Icon && (
                        <div className="flex-shrink-0 bg-white/20 p-3 sm:p-4 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner self-start sm:self-auto">
                            <Icon className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        </div>
                    )}
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{title}</h1>
                        {description && (
                            <p className="mt-2 text-white/80 text-sm sm:text-base font-medium leading-snug max-w-2xl">
                                {description}
                            </p>
                        )}
                    </div>
                </div>
                {children && (
                    <div className="flex items-center gap-4 flex-shrink-0 mt-4 sm:mt-0">
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
}
