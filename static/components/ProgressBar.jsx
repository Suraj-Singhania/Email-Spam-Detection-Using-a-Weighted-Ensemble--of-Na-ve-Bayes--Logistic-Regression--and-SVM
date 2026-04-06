function ProgressBar({ label, value, helperText, tone = "default" }) {
    const { motion } = Motion;
    const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
    const gradientId = `progress-gradient-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    const toneClasses = {
        default: "text-slate-700 dark:text-slate-200",
        spam: "text-rose-700 dark:text-rose-200",
        ham: "text-moss-700 dark:text-moss-200",
    };

    return (
        <div className="space-y-2">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <p className={`text-sm font-semibold ${toneClasses[tone] || toneClasses.default}`}>
                        {label}
                    </p>
                    {helperText ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
                    ) : null}
                </div>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-200">
                    {safeValue.toFixed(1)}%
                </span>
            </div>

            <svg viewBox="0 0 100 12" className="h-3 w-full overflow-visible">
                <defs>
                    <linearGradient id={gradientId} x1="0%" x2="100%" y1="0%" y2="0%">
                        <stop offset="0%" stopColor="#4f9d5d" />
                        <stop offset="55%" stopColor="#f3c969" />
                        <stop offset="100%" stopColor="#ef6a5b" />
                    </linearGradient>
                </defs>
                <rect x="0" y="0" width="100" height="12" rx="6" fill="rgba(148, 163, 184, 0.16)" />
                <motion.rect
                    x="0"
                    y="0"
                    height="12"
                    rx="6"
                    fill={`url(#${gradientId})`}
                    initial={{ width: 0 }}
                    animate={{ width: safeValue }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                />
            </svg>
        </div>
    );
}
