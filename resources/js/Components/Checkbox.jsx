export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-gray-300 text-pga-blue shadow-sm focus:ring-pga-blue ' +
                className
            }
        />
    );
}
