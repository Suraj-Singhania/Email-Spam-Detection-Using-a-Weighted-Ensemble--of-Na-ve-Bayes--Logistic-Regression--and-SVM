function PieTooltip({ active, payload }) {
    if (!active || !payload?.length) {
        return null;
    }

    const point = payload[0]?.payload;
    return (
        <div className="rounded-[18px] border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-white shadow-xl">
            <p className="font-semibold">{point.name}</p>
            <p className="mt-1 text-slate-300">{point.value} emails in this session</p>
        </div>
    );
}

function DashboardSection({ dashboard }) {
    const {
        PieChart,
        Pie,
        Cell,
        Tooltip,
        ResponsiveContainer,
    } = Recharts;

    const chartData = [
        { name: "Spam-like", value: dashboard?.spamCount || 0, color: "#ef6a5b" },
        { name: "Safe", value: dashboard?.hamCount || 0, color: "#4f9d5d" },
    ];

    const stats = [
        {
            label: "Total analyzed emails",
            value: dashboard?.totalAnalyzed ?? 0,
        },
        {
            label: "Validated accuracy",
            value: dashboard?.accuracy != null ? `${dashboard.accuracy}%` : "Awaiting feedback",
        },
        {
            label: "Review queue",
            value: dashboard?.reviewCount ?? 0,
        },
    ];

    const dotClasses = {
        "Spam-like": "bg-rose-400",
        Safe: "bg-moss-500",
    };

    return (
        <Card className="space-y-6" glow>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-moss-600 dark:text-moss-300">
                        Session Dashboard
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                        Live detection pulse
                    </h3>
                </div>
                <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                    Current session
                </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-[22px] border border-white/55 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5"
                    >
                        <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                        <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
                <div className="h-64 rounded-[24px] border border-white/55 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="value"
                                innerRadius={55}
                                outerRadius={90}
                                paddingAngle={4}
                            >
                                {chartData.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip content={<PieTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                    {chartData.map((entry) => (
                        <div
                            key={entry.name}
                            className="rounded-[22px] border border-white/55 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span
                                        className={`h-3.5 w-3.5 rounded-full ${dotClasses[entry.name] || "bg-slate-400"}`}
                                    />
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                        {entry.name}
                                    </span>
                                </div>
                                <span className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                                    {entry.value}
                                </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                {entry.name === "Spam-like"
                                    ? "Includes spam and review-recommended detections."
                                    : "Emails classified as safe by the ensemble."}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
}
