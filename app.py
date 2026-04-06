from collections import Counter
import os
import pickle
import re
import string
from pathlib import Path

from flask import Flask, jsonify, render_template, request

try:
    import nltk
    from nltk.corpus import stopwords
    from nltk.stem import WordNetLemmatizer
except ImportError:
    nltk = None
    stopwords = None
    WordNetLemmatizer = None

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
DEFAULT_STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
    "in", "is", "it", "its", "of", "on", "that", "the", "to", "was", "were", "will",
    "with", "you", "your",
}


# ---------- NLP Setup ----------
class IdentityLemmatizer:
    def lemmatize(self, token):
        return token


lemmatizer = IdentityLemmatizer()
PUNCT_TRANSLATOR = str.maketrans("", "", string.punctuation)
TOKEN_PATTERN = re.compile(r"\s+|\w+|[^\w\s]")
SUSPICIOUS_WORDS = ["verify", "account", "update", "login", "click", "confirm"]
GENERIC_PATTERNS = [
    "following up",
    "recent activity",
    "no further action",
    "review and confirm",
]

if stopwords is not None:
    try:
        stop_words = set(stopwords.words("english"))
    except LookupError:
        stop_words = DEFAULT_STOP_WORDS
else:
    stop_words = DEFAULT_STOP_WORDS

if WordNetLemmatizer is not None:
    candidate_lemmatizer = WordNetLemmatizer()
    try:
        candidate_lemmatizer.lemmatize("test")
        lemmatizer = candidate_lemmatizer
    except LookupError:
        pass

# ---------- Model Metadata ----------
nb_model = None
lr_model = None
svm_model = None
vectorizer = None
feature_names = []
nb_spam_idx = None
lr_spam_idx = None
svm_spam_idx = None
lr_weights = []
nb_weights = []
svm_weights = []
ensemble_weights = []
runtime_initialized = False

label_meta = {
    "HAM": {
        "displayLabel": "Safe Email (HAM)",
        "badge": "Low Risk",
        "icon": "\u2705",
        "tone": "ham",
        "summary": "The message reads like a normal conversation and lacks strong spam indicators.",
    },
    "SUSPICIOUS": {
        "displayLabel": "Review Recommended",
        "badge": "Medium Risk",
        "icon": "\U0001F7E1",
        "tone": "review",
        "summary": "Some patterns look unusual, so the email deserves a second look.",
    },
    "SPAM": {
        "displayLabel": "High Risk Spam",
        "badge": "High Risk",
        "icon": "\U0001F6A8",
        "tone": "spam",
        "summary": "The message has several spam-like signals and should be treated cautiously.",
    },
    "UNCERTAIN": {
        "displayLabel": "Needs More Content",
        "badge": "Low Confidence",
        "icon": "\u2139\uFE0F",
        "tone": "neutral",
        "summary": "There is not enough content yet for a reliable classification.",
    },
}

dashboard_state = {
    "total_analyzed": 0,
    "spam_like_count": 0,
    "ham_count": 0,
    "review_count": 0,
    "feedback": Counter({"correct": 0, "incorrect": 0}),
}


def load_pickle(path):
    with path.open("rb") as model_file:
        return pickle.load(model_file)


def get_calibrated_linear_model(model):
    if hasattr(model, "coef_"):
        return model

    calibrated_models = getattr(model, "calibrated_classifiers_", None) or []
    if not calibrated_models:
        raise AttributeError("Unable to locate a linear estimator on the calibrated SVM model.")

    calibrated = calibrated_models[0]
    estimator = getattr(calibrated, "estimator", None) or getattr(calibrated, "base_estimator", None)
    if estimator is None or not hasattr(estimator, "coef_"):
        raise AttributeError("The calibrated SVM estimator does not expose linear coefficients.")

    return estimator


def initialize_runtime_state():
    global nb_model, lr_model, svm_model, vectorizer
    global feature_names, nb_spam_idx, lr_spam_idx, svm_spam_idx
    global lr_weights, nb_weights, svm_weights, ensemble_weights, runtime_initialized

    if runtime_initialized:
        return

    try:
        nb_model = load_pickle(MODELS_DIR / "nb.pkl")
        lr_model = load_pickle(MODELS_DIR / "lr.pkl")
        svm_model = load_pickle(MODELS_DIR / "svm.pkl")
        vectorizer = load_pickle(MODELS_DIR / "vectorizer.pkl")

        feature_names = vectorizer.get_feature_names_out()

        nb_spam_idx = list(nb_model.classes_).index("spam")
        nb_ham_idx = list(nb_model.classes_).index("ham")
        lr_spam_idx = list(lr_model.classes_).index("spam")
        svm_spam_idx = list(svm_model.classes_).index("spam")

        lr_weights = lr_model.coef_[0]
        nb_weights = nb_model.feature_log_prob_[nb_spam_idx] - nb_model.feature_log_prob_[nb_ham_idx]
        svm_linear_model = get_calibrated_linear_model(svm_model)
        svm_weights = svm_linear_model.coef_[0]
        ensemble_weights = (0.3 * nb_weights) + (0.4 * lr_weights) + (0.3 * svm_weights)
        runtime_initialized = True
    except Exception as exc:
        raise RuntimeError(
            "Model runtime could not be initialized. Install the project dependencies and verify the model files under 'models/'."
        ) from exc


def clean_email(text):
    text = re.sub(r"^(Message-ID|Date|From|To|Subject):.*\n?", "", text, flags=re.MULTILINE)
    text = re.sub(r"--\S+", "", text)
    text = re.sub(r"<.*?>", " ", text)
    text = re.sub(r"http\S+|www\S+", " <URL> ", text)
    text = re.sub(r"\S+@\S+", " <EMAIL> ", text)
    text = text.lower()
    text = text.translate(PUNCT_TRANSLATOR)
    text = re.sub(r"\d+", "", text)
    text = re.sub(r"\s+", " ", text).strip()

    cleaned_tokens = []
    for token in text.split():
        if token not in stop_words and len(token) > 2:
            cleaned_tokens.append(lemmatizer.lemmatize(token))

    return " ".join(cleaned_tokens)


def normalize_token(token):
    if re.match(r"http\S+|www\S+", token):
        token = "url"
    elif re.match(r"\S+@\S+", token):
        token = "email"

    token = token.lower()
    token = token.translate(PUNCT_TRANSLATOR)
    token = re.sub(r"\d+", "", token).strip()

    if not token or token in stop_words or len(token) < 3:
        return None

    return lemmatizer.lemmatize(token)


def extract_features(text):
    features = {}
    lowered = text.lower()
    urls = re.findall(r"http\S+|www\S+", text)
    emails = re.findall(r"\S+@\S+", text)
    normalized_tokens = {
        normalized
        for token in TOKEN_PATTERN.findall(text)
        for normalized in [normalize_token(token)]
        if normalized
    }

    features["url_count"] = len(urls)
    features["email_count"] = len(emails)
    features["suspicious_word_count"] = sum(word in normalized_tokens for word in SUSPICIOUS_WORDS)
    features["contains_generic_pattern"] = any(pattern in lowered for pattern in GENERIC_PATTERNS)
    features["length"] = len(text)

    return features


def build_feature_signals(_text, features):
    signals = []

    if features["url_count"] > 0:
        signals.append(
            {
                "title": "Suspicious links detected",
                "detail": f"{features['url_count']} URL reference(s) were found in the message.",
                "tone": "spam",
            }
        )

    if features["email_count"] > 0:
        signals.append(
            {
                "title": "Email addresses included",
                "detail": f"{features['email_count']} direct email reference(s) appear in the body.",
                "tone": "neutral",
            }
        )

    if features["suspicious_word_count"] > 0:
        signals.append(
            {
                "title": "Risky action language",
                "detail": "The copy includes words often seen in urgent or phishing-style requests.",
                "tone": "spam",
            }
        )

    if features["length"] < 120 and features["url_count"] > 0:
        signals.append(
            {
                "title": "Short message with a link",
                "detail": "Short, action-oriented emails with links are common in phishing campaigns.",
                "tone": "spam",
            }
        )

    if features["contains_generic_pattern"]:
        signals.append(
            {
                "title": "Generic social-engineering phrasing",
                "detail": "The wording resembles common vague prompts used to create urgency.",
                "tone": "spam",
            }
        )

    if not signals:
        signals.append(
            {
                "title": "No strong heuristic triggers",
                "detail": "The message body looks structurally ordinary based on the rule-based checks.",
                "tone": "ham",
            }
        )

    return signals


def build_term_analysis(vectorized_email, raw_text):
    present_terms = []

    for idx, value in zip(vectorized_email.indices, vectorized_email.data):
        feature = feature_names[idx]
        combined_score = float(value * ensemble_weights[idx])
        present_terms.append(
            {
                "term": feature,
                "score": round(combined_score, 4),
                "direction": "spam" if combined_score > 0 else "ham",
                "nbScore": round(float(value * nb_weights[idx]), 4),
                "lrScore": round(float(value * lr_weights[idx]), 4),
                "svmScore": round(float(value * svm_weights[idx]), 4),
            }
        )

    present_terms.sort(key=lambda item: abs(item["score"]), reverse=True)

    top_terms = [
        {
            "term": item["term"],
            "score": abs(item["score"]),
            "direction": item["direction"],
            "reason": (
                "This token pushed the ensemble toward spam."
                if item["direction"] == "spam"
                else "This token pushed the ensemble toward ham."
            ),
        }
        for item in present_terms[:8]
    ]

    unigram_scores = {
        item["term"]: item["score"] for item in present_terms if " " not in item["term"]
    }
    max_abs_score = max((abs(score) for score in unigram_scores.values()), default=1.0)

    highlighted_tokens = []
    for raw_token in TOKEN_PATTERN.findall(raw_text):
        if raw_token.isspace():
            highlighted_tokens.append(
                {"text": raw_token, "tone": "neutral", "intensity": 0.0, "normalized": None}
            )
            continue

        normalized = normalize_token(raw_token)
        score = unigram_scores.get(normalized, 0.0)

        if score > 0.015:
            tone = "spam"
        elif score < -0.015:
            tone = "ham"
        else:
            tone = "neutral"

        highlighted_tokens.append(
            {
                "text": raw_token,
                "tone": tone,
                "intensity": round(min(abs(score) / max_abs_score, 1.0), 4),
                "normalized": normalized,
            }
        )

    return highlighted_tokens, top_terms


def score_to_summary(final_pred, top_terms, signals):
    primary_signal = next((signal for signal in signals if signal["tone"] == "spam"), None)
    ham_signal = next((signal for signal in signals if signal["tone"] == "ham"), None)
    lead_terms = ", ".join(term["term"] for term in top_terms[:3]) if top_terms else ""

    if final_pred == "SPAM":
        if primary_signal and lead_terms:
            return f"{primary_signal['title']} and terms like {lead_terms} increased the spam score."
        if lead_terms:
            return f"Terms like {lead_terms} pushed the ensemble toward a spam verdict."
    elif final_pred == "HAM":
        if ham_signal and lead_terms:
            return f"{ham_signal['title']} and context around {lead_terms} support a safe classification."
        if lead_terms:
            return f"Benign wording such as {lead_terms} helped the model classify this as safe."

    return label_meta[final_pred]["summary"]


def get_dashboard_snapshot():
    feedback_total = dashboard_state["feedback"]["correct"] + dashboard_state["feedback"]["incorrect"]
    accuracy = None

    if feedback_total:
        accuracy = round((dashboard_state["feedback"]["correct"] / feedback_total) * 100, 2)

    return {
        "totalAnalyzed": dashboard_state["total_analyzed"],
        "spamCount": dashboard_state["spam_like_count"],
        "hamCount": dashboard_state["ham_count"],
        "reviewCount": dashboard_state["review_count"],
        "accuracy": accuracy,
        "feedbackCorrect": dashboard_state["feedback"]["correct"],
        "feedbackIncorrect": dashboard_state["feedback"]["incorrect"],
    }


def update_dashboard(final_pred):
    dashboard_state["total_analyzed"] += 1

    if final_pred == "HAM":
        dashboard_state["ham_count"] += 1
    else:
        dashboard_state["spam_like_count"] += 1

    if final_pred == "SUSPICIOUS":
        dashboard_state["review_count"] += 1


def predict_email_ensemble(text):
    cleaned = clean_email(text)
    if cleaned.strip() == "" or len(cleaned.split()) < 2:
        cleaned = text.lower()

    if len(text.strip()) < 3:
        meta = label_meta["UNCERTAIN"]
        return {
            "result": {
                "label": "UNCERTAIN",
                "displayLabel": meta["displayLabel"],
                "badge": meta["badge"],
                "icon": meta["icon"],
                "tone": meta["tone"],
                "confidence": 50,
                "summary": meta["summary"],
            },
            "models": [
                {"name": "Naive Bayes", "score": 50},
                {"name": "Logistic Regression", "score": 50},
                {"name": "SVM", "score": 50},
            ],
            "heuristics": {
                "score": 0,
                "signals": build_feature_signals(text, extract_features(text)),
            },
            "explainability": {
                "highlightedTokens": [{"text": text or "Type more content to analyze.", "tone": "neutral", "intensity": 0.0, "normalized": None}],
                "topInfluentialWords": [],
            },
            "dashboard": get_dashboard_snapshot(),
            "legacy": {
                "Naive Bayes (%)": 50,
                "Logistic Regression (%)": 50,
                "SVM (%)": 50,
                "Heuristic Boost (%)": 0,
                "Final Spam Score (%)": 50,
                "Final Decision": "UNCERTAIN",
            },
        }

    initialize_runtime_state()
    vectorized = vectorizer.transform([cleaned])

    def get_spam_probability(model, spam_index):
        probabilities = model.predict_proba(vectorized)[0]
        return float(probabilities[spam_index])

    nb_spam = get_spam_probability(nb_model, nb_spam_idx)
    lr_spam = get_spam_probability(lr_model, lr_spam_idx)
    svm_spam = get_spam_probability(svm_model, svm_spam_idx)

    ml_score = (0.3 * nb_spam) + (0.4 * lr_spam) + (0.3 * svm_spam)
    features = extract_features(text)

    heuristic_score = 0.0

    if features["url_count"] > 0:
        heuristic_score += 0.25

    if features["url_count"] > 0 and features["suspicious_word_count"] >= 1:
        heuristic_score += 0.2

    if features["length"] < 120 and features["url_count"] > 0:
        heuristic_score += 0.15

    if features["contains_generic_pattern"]:
        heuristic_score += 0.2

    if features["url_count"] > 0:
        final_score = (0.4 * ml_score) + (0.6 * heuristic_score)
    else:
        final_score = (0.7 * ml_score) + (0.3 * heuristic_score)

    final_score = min(1.0, final_score)

    if final_score >= 0.75:
        final_pred = "SPAM"
    elif final_score >= 0.5:
        final_pred = "SUSPICIOUS"
    else:
        final_pred = "HAM"

    highlighted_tokens, top_terms = build_term_analysis(vectorized[0], text)
    heuristic_signals = build_feature_signals(text, features)
    meta = label_meta[final_pred]

    update_dashboard(final_pred)

    response = {
        "result": {
            "label": final_pred,
            "displayLabel": meta["displayLabel"],
            "badge": meta["badge"],
            "icon": meta["icon"],
            "tone": meta["tone"],
            "confidence": round(final_score * 100, 2),
            "summary": score_to_summary(final_pred, top_terms, heuristic_signals),
        },
        "models": [
            {"name": "Naive Bayes", "score": round(nb_spam * 100, 2)},
            {"name": "Logistic Regression", "score": round(lr_spam * 100, 2)},
            {"name": "SVM", "score": round(svm_spam * 100, 2)},
        ],
        "heuristics": {
            "score": round(heuristic_score * 100, 2),
            "signals": heuristic_signals,
        },
        "explainability": {
            "highlightedTokens": highlighted_tokens,
            "topInfluentialWords": top_terms,
        },
        "features": {
            "urlCount": features["url_count"],
            "emailCount": features["email_count"],
            "suspiciousWordCount": features["suspicious_word_count"],
            "length": features["length"],
        },
        "dashboard": get_dashboard_snapshot(),
        "legacy": {
            "Naive Bayes (%)": round(nb_spam * 100, 2),
            "Logistic Regression (%)": round(lr_spam * 100, 2),
            "SVM (%)": round(svm_spam * 100, 2),
            "Heuristic Boost (%)": round(heuristic_score * 100, 2),
            "Final Spam Score (%)": round(final_score * 100, 2),
            "Final Decision": final_pred,
        },
    }

    return response


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(silent=True) or {}
    text = (data.get("message") or "").strip()

    if not text:
        return jsonify({"error": "Please provide email text to analyze."}), 400

    try:
        result = predict_email_ensemble(text)
    except RuntimeError as exc:
        return jsonify({"error": str(exc)}), 503

    return jsonify(result)


@app.route("/feedback", methods=["POST"])
def feedback():
    data = request.get_json(silent=True) or {}
    value = (data.get("value") or "").lower()

    if value not in {"correct", "incorrect"}:
        return jsonify({"error": "Feedback value must be 'correct' or 'incorrect'."}), 400

    dashboard_state["feedback"][value] += 1
    return jsonify({"status": "ok", "dashboard": get_dashboard_snapshot()})


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG", "").lower() == "true")
