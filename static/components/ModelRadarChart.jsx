function RadarTooltip({ active, payload }) {
    if (!active || !payload?.length) {
        return null;
    }

    const point = payload[0]?.payload;
    return (
        <div className="rounded-[18px] border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-white shadow-xl">
            <p className="font-semibold">{point.subject}</p>
            <p className="mt-1 text-slate-300">{Number(point.score).toFixed(1)}% spam risk</p>
        </div>
    );
}

function ModelRadarChart({ models = [] }) {
    const {
        PolarGrid,
        PolarAngleAxis,
        PolarRadiusAxis,
        Radar,
        RadarChart,
        ResponsiveContainer,
        Tooltip,
    } = Recharts;

    const chartData = models.map((model) => ({
        subject: model.name,
        score: Number(model.score) || 0,
        fullMark: 100,
    }));

    return (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData}>
                    <PolarGrid stroke="rgba(148, 163, 184, 0.22)" />
                    <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: "#5b6b63", fontSize: 12, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis
                        angle={90}
                        domain={[0, 100]}
                        tick={{ fill: "#94a3b8", fontSize: 10 }}
                    />
                    <Radar
                        name="Spam Risk"
                        dataKey="score"
                        stroke="#4f9d5d"
                        fill="#4f9d5d"
                        fillOpacity={0.28}
                    />
                    <Tooltip content={<RadarTooltip />} />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    );
}
