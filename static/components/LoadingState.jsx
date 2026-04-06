function LoadingState() {
    const { motion } = Motion;

    return (
        <Card className="overflow-hidden" glow>
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                <div className="space-y-4">
                    <span className="inline-flex rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.32em] text-moss-700 dark:border-white/10 dark:bg-white/5 dark:text-moss-200">
                        Analyzing...
                    </span>
                    <h2 className="text-3xl font-semibold text-slate-900 dark:text-white">
                        Inspecting language, model agreement, and heuristic risk
                    </h2>
                    <p className="text-base leading-7 text-slate-500 dark:text-slate-400">
                        The ensemble is scoring the email and preparing the explainability layer.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    {[0, 1, 2].map((item) => (
                        <motion.div
                            key={item}
                            className="rounded-[24px] border border-white/55 bg-white/75 p-5 dark:border-white/10 dark:bg-white/5"
                            initial={{ opacity: 0.4, y: 16 }}
                            animate={{ opacity: [0.4, 1, 0.4], y: [16, 0, 16] }}
                            transition={{ duration: 1.4, repeat: Infinity, delay: item * 0.15 }}
                        >
                            <div className="h-3 w-24 rounded-full bg-slate-200 dark:bg-white/10" />
                            <div className="mt-6 h-10 rounded-2xl bg-slate-100 dark:bg-white/10" />
                            <div className="mt-4 h-3 rounded-full bg-slate-100 dark:bg-white/10" />
                            <div className="mt-2 h-3 w-3/4 rounded-full bg-slate-100 dark:bg-white/10" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </Card>
    );
}
