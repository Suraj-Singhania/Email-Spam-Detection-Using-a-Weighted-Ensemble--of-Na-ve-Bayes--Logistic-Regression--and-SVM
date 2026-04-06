function Button({
    children,
    variant = "primary",
    size = "md",
    className = "",
    loading = false,
    icon = null,
    ...props
}) {
    const baseClasses =
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-moss-300/70 disabled:cursor-not-allowed disabled:opacity-60";

    const variantClasses = {
        primary:
            "bg-gradient-to-r from-moss-500 via-sage to-sun text-white shadow-lg shadow-moss-500/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-moss-500/25",
        secondary:
            "border border-white/60 bg-white/80 text-slate-800 shadow-md shadow-slate-900/5 hover:border-moss-200 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10",
        ghost:
            "bg-transparent text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/10",
        danger:
            "bg-rose-500 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-400",
    };

    const sizeClasses = {
        sm: "px-4 py-2 text-sm",
        md: "px-5 py-3 text-sm",
        lg: "px-6 py-3.5 text-base",
    };

    return (
        <button
            type={props.type || "button"}
            className={`${baseClasses} ${variantClasses[variant] || variantClasses.primary} ${sizeClasses[size] || sizeClasses.md} ${className}`}
            disabled={loading || props.disabled}
            {...props}
        >
            {loading ? (
                <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span>Analyzing...</span>
                </>
            ) : (
                <>
                    {icon ? <span className="text-base leading-none">{icon}</span> : null}
                    <span>{children}</span>
                </>
            )}
        </button>
    );
}
