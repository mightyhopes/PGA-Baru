import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start border-l-4 py-2 pe-4 ps-3 ${
                active
                    ? 'border-pga-blue bg-pga-blue/10 text-pga-blue focus:border-pga-blue-hover focus:bg-pga-blue/20 focus:text-pga-blue-hover'
                    : 'border-transparent text-pga-gray hover:border-pga-gray/30 hover:bg-pga-gray/5 hover:text-pga-blue focus:border-pga-gray/30 focus:bg-pga-gray/5 focus:text-pga-blue'
            } text-base font-medium transition duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {children}
        </Link>
    );
}
