function ResultHero({ analysis, onFeedback, feedbackState }) {
    const result = analysis?.result || {};
    const models = analysis?.models || [];

    const toneClasses = {
        ham: "from-moss-400/25 via-white/70 to-white/60 dark:from-moss-500/10 dark:via-slate-900/80 dark:to-slate-900/70",
        review: "from-amber-300/30 via-white/70 to-white/60 dark:from-amber-500/10 dark:via-slate-900/80 dark:to-slate-900/70",
        spam: "from-rose-300/30 via-white/70 to-white/60 dark:from-rose-500/10 dark:via-slate-900/80 dark:to-slate-900/70",
        neutral: "from-slate-200/20 via-white/70 to-white/60 dark:from-slate-500/10 dark:via-slate-900/80 dark:to-slate-900/70",
    };

    return (
        <Card className={`space-y-6 bg-gradient-to-br ${toneClasses[result.tone] || toneClasses.neutral}`} glow>
            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/75 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                        <span>{result.icon}</span>
                        <span>{result.badge}</span>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                            Final Label
                        </p>
                        <h2 className="mt-3 text-4xl font-semibold text-slate-900 dark:text-white">
                            {result.displayLabel}
                        </h2>
                        <p className="mt-3 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
                            {result.summary}
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        {models.map((model) => (
                            <div
                                key={model.name}
                                className="rounded-[22px] border border-white/55 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5"
                            >
                                <p className="text-sm text-slate-500 dark:text-slate-400">{model.name}</p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                                    {Number(model.score).toFixed(1)}%
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="rounded-[26px] border border-white/55 bg-white/75 p-5 text-center dark:border-white/10 dark:bg-white/5">
                        <ConfidenceGauge value={result.confidence} tone={result.tone} />
                        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                            Higher values mean the ensemble sees stronger spam risk.
                        </p>
                    </div>

                    <div className="rounded-[26px] border border-white/55 bg-white/75 p-5 dark:border-white/10 dark:bg-white/5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            Was this prediction helpful?
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Quick feedback powers the session-level dashboard below.
                        </p>
                        <div className="mt-4">
                            <FeedbackButtons onSubmit={onFeedback} state={feedbackState} />
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
