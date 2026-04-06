const SAMPLE_EMAILS = {
    safe: `Hi Priya,

Thanks for sending the revised budget sheet. I reviewed the numbers and they look good for next week's planning discussion.

Please keep the team copied when you send the final version.

Best,
Suraj`,
    spam: `Subject: Urgent account review

We noticed recent activity on your payroll account. Please verify your login immediately to avoid suspension:
http://secure-review-now.example.com

No further action will be taken until you confirm your information.`,
};

const state = {
    analysis: null,
    lastAnalyzedText: "",
};

function $(id) {
    return document.getElementById(id);
}

function setHidden(element, hidden) {
    element.classList.toggle("hidden", hidden);
}

function showError(message) {
    const box = $("errorBox");
    box.textContent = message;
    setHidden(box, !message);
}

function setLoading(loading) {
    $("analyzeBtn").disabled = loading;
    $("analyzeBtn").textContent = loading ? "Analyzing..." : "Analyze Email";
    setHidden($("loadingBox"), !loading);
}

function updateDashboard(dashboard = {}) {
    $("dashboardTotal").textContent = dashboard.totalAnalyzed ?? 0;
    $("dashboardSpam").textContent = dashboard.spamCount ?? 0;
    $("dashboardHam").textContent = dashboard.hamCount ?? 0;
    $("dashboardReview").textContent = dashboard.reviewCount ?? 0;
    $("dashboardAccuracy").textContent =
        dashboard.accuracy != null ? `${dashboard.accuracy}%` : "Awaiting feedback";
    $("dashboardFeedback").textContent =
        `${dashboard.feedbackCorrect ?? 0} correct / ${dashboard.feedbackIncorrect ?? 0} incorrect`;
}

function renderModels(models = []) {
    const container = $("modelScores");
    container.innerHTML = "";

    models.forEach((model) => {
        const row = document.createElement("div");
        row.className = "progress-block";
        row.innerHTML = `
            <div class="progress-head">
                <span>${model.name}</span>
                <strong>${Number(model.score || 0).toFixed(2)}%</strong>
            </div>
            <div class="progress-track">
                <div class="progress-fill" style="width: ${Math.max(0, Math.min(100, model.score || 0))}%"></div>
            </div>
        `;
        container.appendChild(row);
    });
}

function renderSignals(signals = []) {
    const container = $("signalList");
    container.innerHTML = "";

    if (!signals.length) {
        container.innerHTML = `<div class="info-card">No heuristic signals available.</div>`;
        return;
    }

    signals.forEach((signal) => {
        const item = document.createElement("div");
        item.className = `info-card tone-${signal.tone || "neutral"}`;
        item.innerHTML = `
            <strong>${signal.title}</strong>
            <p>${signal.detail}</p>
        `;
        container.appendChild(item);
    });
}

function renderTopWords(words = []) {
    const container = $("topWords");
    container.innerHTML = "";

    if (!words.length) {
        container.innerHTML = `<div class="info-card">No influential terms were returned for this message.</div>`;
        return;
    }

    words.forEach((word) => {
        const item = document.createElement("div");
        item.className = `info-card tone-${word.direction || "neutral"}`;
        item.innerHTML = `
            <div class="word-row">
                <strong>${word.term}</strong>
                <span>${Number(word.score || 0).toFixed(4)}</span>
            </div>
            <p>${word.reason || ""}</p>
        `;
        container.appendChild(item);
    });
}

function renderResult(data) {
    state.analysis = data;
    updateDashboard(data.dashboard || {});
    setHidden($("resultSection"), false);

    const result = data.result || {};
    const features = data.features || {};
    const heuristics = data.heuristics || {};

    $("resultBadge").textContent = result.badge || result.label || "Result";
    $("resultBadge").className = `badge badge-${result.tone || "neutral"}`;
    $("resultLabel").textContent = `${result.icon || ""} ${result.displayLabel || result.label || "Unknown"}`.trim();
    $("resultLabel").className = `result-label tone-text-${result.tone || "neutral"}`;
    $("resultSummary").textContent = result.summary || "No summary available.";
    $("resultConfidence").textContent = `${Number(result.confidence || 0).toFixed(2)}%`;

    $("featureUrls").textContent = features.urlCount ?? 0;
    $("featureEmails").textContent = features.emailCount ?? 0;
    $("featureRiskTerms").textContent = features.suspiciousWordCount ?? 0;
    $("featureLength").textContent = features.length ?? 0;
    $("heuristicScore").textContent = `${Number(heuristics.score || 0).toFixed(2)}%`;

    renderModels(data.models || []);
    renderSignals(heuristics.signals || []);
    renderTopWords(data.explainability?.topInfluentialWords || []);
}

async function analyzeEmail() {
    const message = $("emailText").value.trim();
    if (!message) {
        showError("Please paste an email or upload a .txt/.eml file first.");
        return;
    }

    showError("");
    setLoading(true);

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Unable to analyze the email.");
        }

        state.lastAnalyzedText = message;
        renderResult(data);
    } catch (error) {
        showError(error.message || "Something went wrong while analyzing the email.");
    } finally {
        setLoading(false);
    }
}

async function sendFeedback(value) {
    if (!state.analysis) {
        showError("Run an analysis before sending feedback.");
        return;
    }

    showError("");

    try {
        const response = await fetch("/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                value,
                message: state.lastAnalyzedText,
                label: state.analysis.result?.label,
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Unable to submit feedback.");
        }

        updateDashboard(data.dashboard || {});
    } catch (error) {
        showError(error.message || "Feedback could not be saved.");
    }
}

function handleFileUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
        return;
    }

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".txt") && !lowerName.endsWith(".eml")) {
        showError("Only .txt and .eml files are supported.");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        $("emailText").value = String(reader.result || "");
        showError("");
    };
    reader.onerror = () => {
        showError("The selected file could not be read.");
    };
    reader.readAsText(file);
}

function init() {
    $("sampleSpam").addEventListener("click", () => {
        $("emailText").value = SAMPLE_EMAILS.spam;
        showError("");
    });

    $("sampleSafe").addEventListener("click", () => {
        $("emailText").value = SAMPLE_EMAILS.safe;
        showError("");
    });

    $("clearInput").addEventListener("click", () => {
        $("emailText").value = "";
        showError("");
    });

    $("analyzeBtn").addEventListener("click", analyzeEmail);
    $("feedbackCorrect").addEventListener("click", () => sendFeedback("correct"));
    $("feedbackIncorrect").addEventListener("click", () => sendFeedback("incorrect"));
    $("emailFile").addEventListener("change", handleFileUpload);

    updateDashboard();
}

document.addEventListener("DOMContentLoaded", init);
