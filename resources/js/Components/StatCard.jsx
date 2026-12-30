export default function StatCard({ title, value, unit, description, accentFrom, accentTo }) {
    return (
        <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${accentFrom} ${accentTo} p-4 sm:p-5 shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5 text-white`}>
            {/* Background Decoration */}
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white opacity-10" />
            
            <div className="relative flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <p className="text-[0.65rem] font-bold uppercase tracking-widest text-white/80 leading-tight">
                        {title}
                    </p>
                    <div className="mt-1 sm:mt-2 flex items-baseline gap-1.5 min-w-0">
                        <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white truncate" title={value}>
                            {value}
                        </h3>
                        {unit && <span className="text-sm font-bold text-white/80 shrink-0">{unit}</span>}
                    </div>
                    {description && (
                        <p className="mt-1 text-[11px] sm:text-xs font-medium text-white/80 leading-snug">
                            {description}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
