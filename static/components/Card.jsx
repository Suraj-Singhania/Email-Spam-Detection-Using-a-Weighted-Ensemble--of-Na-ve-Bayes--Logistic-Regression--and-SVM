function Card({ children, className = "", glow = false }) {
    return (
        <div
            className={`rounded-[28px] border border-white/55 bg-white/70 p-5 shadow-xl shadow-moss-900/5 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-slate-900/70 ${
                glow ? "shadow-glow" : ""
            } ${className}`}
        >
            {children}
        </div>
    );
}
