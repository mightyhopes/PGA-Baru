import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none ' +
                (active
                    ? 'border-pga-blue text-pga-blue focus:border-pga-blue-hover'
                    : 'border-transparent text-pga-gray hover:border-pga-gray/50 hover:text-pga-blue focus:border-pga-gray/50 focus:text-pga-blue') +
                className
            }
        >
            {children}
        </Link>
    );
}
