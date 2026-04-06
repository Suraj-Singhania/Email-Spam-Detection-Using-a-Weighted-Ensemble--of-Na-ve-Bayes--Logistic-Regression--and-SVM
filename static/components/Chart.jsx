function Chart({ eyebrow, title, children, className = "" }) {
    return (
        <Card className={`space-y-5 ${className}`}>
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                    {eyebrow}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{title}</h3>
            </div>
            {children}
        </Card>
    );
}
