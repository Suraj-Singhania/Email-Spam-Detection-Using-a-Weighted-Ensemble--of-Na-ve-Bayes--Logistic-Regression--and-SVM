function ModeToggle({ value, onChange }) {
    const options = [
        { id: "simple", label: "Simple Mode", hint: "Final verdict only" },
        { id: "advanced", label: "Advanced Mode", hint: "Explainability + models" },
    ];

    return (
        <div className="inline-flex rounded-full border border-white/60 bg-white/75 p-1 shadow-md shadow-slate-900/5 dark:border-white/10 dark:bg-white/5">
            {options.map((option) => (
                <button
                    key={option.id}
                    type="button"
                    onClick={() => onChange(option.id)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        value === option.id
                            ? "bg-moss-600 text-white shadow-md shadow-moss-900/20"
                            : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
