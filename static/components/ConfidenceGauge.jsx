function ConfidenceGauge({ value, tone = "neutral" }) {
    const { motion } = Motion;
    const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    const progress = circumference - (safeValue / 100) * circumference;

    const toneClasses = {
        ham: "text-moss-700 dark:text-moss-200",
        review: "text-amber-700 dark:text-amber-200",
        spam: "text-rose-700 dark:text-rose-200",
        neutral: "text-slate-700 dark:text-slate-200",
    };

    return (
        <div className="relative mx-auto h-40 w-40">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <defs>
                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#4f9d5d" />
                        <stop offset="55%" stopColor="#f3c969" />
                        <stop offset="100%" stopColor="#ef6a5b" />
                    </linearGradient>
                </defs>
                <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.18)"
                    strokeWidth="10"
                />
                <motion.circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="url(#gaugeGradient)"
                    strokeLinecap="round"
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: progress }}
                    transition={{ duration: 1, ease: "easeOut" }}
                />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={`text-4xl font-bold ${toneClasses[tone] || toneClasses.neutral}`}>
                    {safeValue.toFixed(0)}%
                </span>
                <span className="mt-1 text-xs font-medium uppercase tracking-[0.32em] text-slate-500 dark:text-slate-400">
                    Confidence
                </span>
            </div>
        </div>
    );
}
