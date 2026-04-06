// Demo payloads keep the interface feeling alive before the first live API call.
window.SPAM_DETECTOR_MOCK = {
    samples: {
        safe: `Hi Priya,

Thanks for sending the updated budget sheet. I reviewed the numbers and everything looks aligned for next week's planning session.

Let's finalize the deck tomorrow afternoon.

Best,
Suraj`,
        spam: `Subject: Urgent account review

We noticed recent activity on your payroll account. Please verify your login immediately to avoid suspension:
http://secure-review-now.example.com

No further action will be taken until you confirm your information.`
    },
    analysis: {
        result: {
            label: "SPAM",
            displayLabel: "High Risk Spam",
            badge: "High Risk",
            icon: "🚨",
            tone: "spam",
            confidence: 86.4,
            summary: "Suspicious links detected and terms like verify, login, account increased the spam score."
        },
        models: [
            { name: "Naive Bayes", score: 82.1 },
            { name: "Logistic Regression", score: 89.5 },
            { name: "SVM", score: 84.7 }
        ],
        heuristics: {
            score: 60,
            signals: [
                {
                    title: "Suspicious links detected",
                    detail: "A link is present alongside urgent action wording.",
                    tone: "spam"
                },
                {
                    title: "Risky action language",
                    detail: "Words like verify and login commonly appear in phishing messages.",
                    tone: "spam"
                }
            ]
        },
        explainability: {
            highlightedTokens: [
                { text: "Please", tone: "neutral", intensity: 0, normalized: "please" },
                { text: " ", tone: "neutral", intensity: 0, normalized: null },
                { text: "verify", tone: "spam", intensity: 0.98, normalized: "verify" },
                { text: " ", tone: "neutral", intensity: 0, normalized: null },
                { text: "your", tone: "neutral", intensity: 0, normalized: "your" },
                { text: " ", tone: "neutral", intensity: 0, normalized: null },
                { text: "account", tone: "spam", intensity: 0.86, normalized: "account" },
                { text: " ", tone: "neutral", intensity: 0, normalized: null },
                { text: "and", tone: "neutral", intensity: 0, normalized: null },
                { text: " ", tone: "neutral", intensity: 0, normalized: null },
                { text: "login", tone: "spam", intensity: 0.92, normalized: "login" }
            ],
            topInfluentialWords: [
                {
                    term: "verify",
                    score: 0.91,
                    direction: "spam",
                    reason: "This token pushed the ensemble toward spam."
                },
                {
                    term: "login",
                    score: 0.86,
                    direction: "spam",
                    reason: "This token pushed the ensemble toward spam."
                },
                {
                    term: "account",
                    score: 0.72,
                    direction: "spam",
                    reason: "This token pushed the ensemble toward spam."
                },
                {
                    term: "thanks",
                    score: 0.24,
                    direction: "ham",
                    reason: "This token pushed the ensemble toward ham."
                }
            ]
        },
        features: {
            urlCount: 1,
            emailCount: 0,
            suspiciousWordCount: 3,
            length: 238
        },
        dashboard: {
            totalAnalyzed: 128,
            spamCount: 52,
            hamCount: 76,
            reviewCount: 11,
            accuracy: 96.2,
            feedbackCorrect: 49,
            feedbackIncorrect: 2
        }
    }
};
