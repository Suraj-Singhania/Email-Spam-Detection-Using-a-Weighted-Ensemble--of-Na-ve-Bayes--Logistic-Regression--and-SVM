function SpamDetectorApp() {
    const { useEffect, useMemo, useState } = React;
    const { AnimatePresence, motion } = Motion;

    const mock = window.SPAM_DETECTOR_MOCK || {};
    const sampleEmails = mock.samples || {};

    const [theme, setTheme] = useState(() => {
        const storedTheme = window.localStorage.getItem("spam-detector-theme");
        if (storedTheme) {
            return storedTheme;
        }

        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });
    const [mode, setMode] = useState("advanced");
    const [emailText, setEmailText] = useState(sampleEmails.spam || "");
    const [analysis, setAnalysis] = useState(mock.analysis || null);
    const [dashboard, setDashboard] = useState(mock.analysis?.dashboard || null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [feedbackState, setFeedbackState] = useState("idle");
    const [lastAnalyzedText, setLastAnalyzedText] = useState(sampleEmails.spam || "");

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        window.localStorage.setItem("spam-detector-theme", theme);
    }, [theme]);

    const analysisSummary = useMemo(() => {
        if (!analysis) {
            return [];
        }

        return [
            {
                label: "Links found",
                value: analysis.features?.urlCount ?? 0,
            },
            {
                label: "Emails found",
                value: analysis.features?.emailCount ?? 0,
            },
            {
                label: "Risk terms",
                value: analysis.features?.suspiciousWordCount ?? 0,
            },
            {
                label: "Heuristic boost",
                value: `${Number(analysis.heuristics?.score || 0).toFixed(1)}%`,
            },
        ];
    }, [analysis]);

    // Hit the Flask API and swap the placeholder/demo payload with a live result.
    const handleAnalyze = async () => {
        if (!emailText.trim()) {
            setError("Paste an email or upload a .txt/.eml file first.");
            return;
        }

        setLoading(true);
        setError("");
        setFeedbackState("idle");

        try {
            const response = await fetch("/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: emailText }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to analyze the email.");
            }

            setAnalysis(data);
            setDashboard(data.dashboard || dashboard);
            setLastAnalyzedText(emailText);
        } catch (requestError) {
            setError(requestError.message || "Something went wrong while analyzing the email.");
        } finally {
            setLoading(false);
        }
    };

    const handleFeedback = async (value) => {
        setFeedbackState("sending");

        try {
            const response = await fetch("/feedback", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    value,
                    message: lastAnalyzedText,
                    label: analysis?.result?.label,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to submit feedback.");
            }

            setDashboard(data.dashboard || dashboard);
            setFeedbackState(value);
        } catch (requestError) {
            setFeedbackState("idle");
            setError(requestError.message || "Feedback could not be saved.");
        }
    };

    // Read local email files client-side so users can preview/edit before analysis.
    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        const lowerName = file.name.toLowerCase();
        if (!lowerName.endsWith(".txt") && !lowerName.endsWith(".eml")) {
            setError("Only .txt and .eml files are supported.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setEmailText(String(reader.result || ""));
            setError("");
        };
        reader.onerror = () => {
            setError("The selected file could not be read.");
        };
        reader.readAsText(file);
    };

    const useSample = (type) => {
        setEmailText(sampleEmails[type] || "");
        setError("");
    };

    return (
        <div className="relative min-h-screen overflow-hidden">
            <div className="pointer-events-none absolute inset-0 glass-grid opacity-40" />
            <div className="pointer-events-none absolute left-[-12%] top-[-12%] h-72 w-72 rounded-full bg-moss-300/35 blur-3xl dark:bg-moss-500/20" />
            <div className="pointer-events-none absolute right-[-8%] top-24 h-72 w-72 rounded-full bg-sun/25 blur-3xl dark:bg-sun/10" />

            <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                <motion.section
                    className="space-y-6"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    <Card className="overflow-hidden bg-hero-mesh dark:bg-dark-mesh" glow>
                        <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr] xl:items-end">
                            <div className="space-y-5">
                                <span className="inline-flex rounded-full border border-white/60 bg-white/75 px-3 py-1 text-xs font-semibold uppercase tracking-[0.32em] text-moss-700 dark:border-white/10 dark:bg-white/5 dark:text-moss-200">
                                    AI-powered email screening
                                </span>
                                <div>
                                    <h1 className="text-4xl font-semibold tracking-tight text-pine dark:text-white sm:text-5xl">
                                        🌿 Spam Detector
                                    </h1>
                                    <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
                                        A production-style spam analysis experience with ensemble scoring,
                                        explainable word highlights, and responsive visual feedback.
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <ModeToggle value={mode} onChange={setMode} />
                                    <ThemeToggle
                                        theme={theme}
                                        onToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                {[
                                    { label: "Ensemble models", value: "3" },
                                    { label: "Explainability layer", value: "Live" },
                                    { label: "Upload formats", value: ".txt / .eml" },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-[24px] border border-white/60 bg-white/75 p-4 backdrop-blur dark:border-white/10 dark:bg-white/5"
                                    >
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                                        <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <div className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
                        <Card className="space-y-5">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                                        Input Workspace
                                    </p>
                                    <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                                        Drop in any email body
                                    </h2>
                                </div>

                                <label className="inline-flex cursor-pointer">
                                    <input
                                        type="file"
                                        accept=".txt,.eml"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    <span className="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-md shadow-slate-900/5 transition hover:border-moss-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                                        <span>📎</span>
                                        <span>Upload File</span>
                                    </span>
                                </label>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button variant="secondary" size="sm" onClick={() => useSample("spam")}>
                                    Load demo spam
                                </Button>
                                <Button variant="secondary" size="sm" onClick={() => useSample("safe")}>
                                    Load demo safe email
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => setEmailText("")}>
                                    Clear
                                </Button>
                            </div>

                            <label className="block">
                                <span className="mb-3 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Email content
                                </span>
                                <textarea
                                    value={emailText}
                                    onChange={(event) => setEmailText(event.target.value)}
                                    placeholder="Paste the full email body here..."
                                    className="min-h-[280px] w-full rounded-[28px] border border-white/60 bg-white/80 px-5 py-4 text-base leading-7 text-slate-800 shadow-inner shadow-slate-900/5 outline-none transition placeholder:text-slate-400 focus:border-moss-300 focus:ring-4 focus:ring-moss-200/40 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-moss-500/60 dark:focus:ring-moss-500/10"
                                />
                            </label>

                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Tip: longer emails produce richer word-level explanations.
                                </p>
                                <Button size="lg" icon="🧠" loading={loading} onClick={handleAnalyze}>
                                    Analyze Email
                                </Button>
                            </div>

                            {error ? (
                                <div className="rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100">
                                    {error}
                                </div>
                            ) : null}
                        </Card>

                        <DashboardSection dashboard={dashboard || mock.analysis?.dashboard || {}} />
                    </div>

                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                            >
                                <LoadingState />
                            </motion.div>
                        ) : analysis ? (
                            <motion.div
                                key={`result-${analysis.result?.label}-${analysis.result?.confidence}`}
                                className="space-y-6"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                                transition={{ duration: 0.35 }}
                            >
                                <ResultHero
                                    analysis={analysis}
                                    onFeedback={handleFeedback}
                                    feedbackState={feedbackState}
                                />

                                {mode === "advanced" ? (
                                    <>
                                        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                                            <Card className="space-y-5">
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                                                        Model Breakdown
                                                    </p>
                                                    <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                                                        Ensemble confidence by model
                                                    </h3>
                                                </div>

                                                <div className="space-y-4">
                                                    {analysis.models?.map((model) => (
                                                        <ProgressBar
                                                            key={model.name}
                                                            label={model.name}
                                                            value={model.score}
                                                            helperText="Higher means stronger spam tendency."
                                                            tone={
                                                                analysis.result?.tone === "ham"
                                                                    ? "ham"
                                                                    : analysis.result?.tone === "spam"
                                                                      ? "spam"
                                                                      : "default"
                                                            }
                                                        />
                                                    ))}
                                                </div>
                                            </Card>

                                            <Chart
                                                eyebrow="Chart View"
                                                title="Radar of model agreement"
                                            >
                                                <ModelRadarChart models={analysis.models} />
                                            </Chart>
                                        </div>

                                        <Card className="space-y-5">
                                            <div className="flex flex-wrap items-start justify-between gap-4">
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                                                        Detection Signals
                                                    </p>
                                                    <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                                                        Feature summary
                                                    </h3>
                                                </div>
                                                <span className="rounded-full border border-white/60 bg-white/75 px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                                    Heuristic score: {Number(analysis.heuristics?.score || 0).toFixed(1)}%
                                                </span>
                                            </div>

                                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                                {analysisSummary.map((item) => (
                                                    <div
                                                        key={item.label}
                                                        className="rounded-[22px] border border-white/55 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5"
                                                    >
                                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                                            {item.label}
                                                        </p>
                                                        <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">
                                                            {item.value}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </Card>

                                        <ExplainabilityPanel analysis={analysis} />
                                    </>
                                ) : null}
                            </motion.div>
                        ) : null}
                    </AnimatePresence>
                </motion.section>
            </main>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<SpamDetectorApp />);
