function FeedbackButtons({ onSubmit, state = "idle" }) {
    const isBusy = state === "sending";
    const isCorrect = state === "correct";
    const isIncorrect = state === "incorrect";

    return (
        <div className="flex flex-wrap items-center gap-3">
            <Button
                variant={isCorrect ? "primary" : "secondary"}
                size="sm"
                loading={false}
                disabled={isBusy}
                icon="👍"
                onClick={() => onSubmit("correct")}
            >
                {isCorrect ? "Marked Correct" : "Correct"}
            </Button>
            <Button
                variant={isIncorrect ? "danger" : "secondary"}
                size="sm"
                disabled={isBusy}
                icon="👎"
                onClick={() => onSubmit("incorrect")}
            >
                {isIncorrect ? "Marked Incorrect" : "Incorrect"}
            </Button>
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Feedback improves the session dashboard accuracy signal.
            </p>
        </div>
    );
}
