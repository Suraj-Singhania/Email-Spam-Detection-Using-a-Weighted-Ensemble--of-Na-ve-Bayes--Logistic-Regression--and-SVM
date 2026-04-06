function ExplainabilityPanel({ analysis }) {
    const tokens = analysis?.explainability?.highlightedTokens || [];
    const topWords = analysis?.explainability?.topInfluentialWords || [];
    const signals = analysis?.heuristics?.signals || [];

    const toneMap = {
        spam: {
            soft: "bg-rose-100/80 text-rose-800 token-glow-spam dark:bg-rose-500/15 dark:text-rose-100",
            medium: "bg-rose-200/80 text-rose-900 token-glow-spam dark:bg-rose-500/20 dark:text-rose-50",
            strong: "bg-rose-300/90 text-rose-950 token-glow-spam dark:bg-rose-500/30 dark:text-white",
        },
        ham: {
            soft: "bg-moss-100/80 text-moss-800 token-glow-ham dark:bg-moss-500/12 dark:text-moss-100",
            medium: "bg-moss-200/80 text-moss-900 token-glow-ham dark:bg-moss-500/18 dark:text-moss-50",
            strong: "bg-moss-300/90 text-moss-950 token-glow-ham dark:bg-moss-500/28 dark:text-white",
        },
        neutral: {
            soft: "text-slate-700 dark:text-slate-200",
            medium: "text-slate-700 dark:text-slate-200",
            strong: "text-slate-700 dark:text-slate-200",
        },
    };

    const getTokenClass = (token) => {
        const intensity = Number(token.intensity) || 0;
        const bucket = intensity > 0.66 ? "strong" : intensity > 0.32 ? "medium" : "soft";
        const toneClasses = toneMap[token.tone] || toneMap.neutral;

        if (token.tone === "neutral" || token.text.trim() === "") {
            return "text-slate-700 dark:text-slate-200";
        }

        return `rounded-xl px-1.5 py-0.5 transition-colors duration-200 ${toneClasses[bucket]}`;
    };

    return (
        <div className="grid gap-5 xl:grid-cols-[1.3fr_0.9fr]">
            <Card className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                            Explainability
                        </p>
                        <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                            Highlighted message rationale
                        </h3>
                    </div>
                    <span className="rounded-full border border-white/50 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                        Green = safe signal, red = spam signal
                    </span>
                </div>

                <div className="rounded-[24px] border border-white/50 bg-white/60 p-4 text-[15px] leading-8 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-100">
                    {tokens.map((token, index) => (
                        <span key={`${token.text}-${index}`} className={getTokenClass(token)}>
                            {token.text}
                        </span>
                    ))}
                </div>
            </Card>

            <div className="space-y-5">
                <Card className="space-y-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                            Top Influential Words
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">
                            What moved the ensemble
                        </h3>
                    </div>

                    <div className="space-y-3">
                        {topWords.length ? (
                            topWords.map((item) => (
                                <div
                                    key={item.term}
                                    className="rounded-2xl border border-white/50 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-semibold text-slate-900 dark:text-white">
                                            {item.term}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                item.direction === "spam"
                                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-100"
                                                    : "bg-moss-100 text-moss-700 dark:bg-moss-500/20 dark:text-moss-100"
                                            }`}
                                        >
                                            {item.direction === "spam" ? "Spam lift" : "Ham lift"}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                        {item.reason}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Run an analysis to surface the most influential tokens.
                            </p>
                        )}
                    </div>
                </Card>

                <Card className="space-y-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                            Heuristic Signals
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">
                            Rule-based checks
                        </h3>
                    </div>

                    <div className="space-y-3">
                        {signals.map((signal) => (
                            <div
                                key={signal.title}
                                className="rounded-2xl border border-white/50 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5"
                            >
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`h-2.5 w-2.5 rounded-full ${
                                            signal.tone === "spam"
                                                ? "bg-rose-400"
                                                : signal.tone === "ham"
                                                  ? "bg-moss-400"
                                                  : "bg-slate-300"
                                        }`}
                                    />
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                        {signal.title}
                                    </p>
                                </div>
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    {signal.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
}
