# 🌿 Spam Detector  
### 🚀 Intelligent Email Spam Classifier using Machine Learning

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.9-blue?logo=python">
  <img src="https://img.shields.io/badge/Flask-Web%20App-green?logo=flask">
  <img src="https://img.shields.io/badge/Machine%20Learning-Scikit--Learn-orange">
  <img src="https://img.shields.io/badge/Status-Active-success">
</p>

---

## 📌 Overview

**Spam Detector** is a smart email spam detection system that classifies messages as **SPAM or HAM** using an ensemble of machine learning models.

It combines multiple classifiers to improve accuracy and provides a clean, interactive web interface for real-time predictions.

---
<img width="1138" height="725" alt="spam-detection" src="https://github.com/user-attachments/assets/e9b28f24-f336-41b3-8848-83cd9ef1d8db" />

## ✨ Features

- 🤖 Ensemble Learning (Naive Bayes + Logistic Regression + SVM)
- 📊 Individual Model Confidence Scores
- 🎯 Final Spam Confidence Score
- ⚠️ Input Validation & Error Handling
- 🎨 Modern UI (Pastel + Glassmorphism Design)
- ⚡ Real-time Prediction with Flask API

---

## 📸 Demo

<p align="center">
  <img src="screenshot.png" width="600">
</p>

---

## 🧠 How It Works

```mermaid
graph TD
A[User Input] --> B[Text Preprocessing]
B --> C[TF-IDF Vectorization]
C --> D[Naive Bayes]
C --> E[Logistic Regression]
C --> F[SVM]
D --> G[Ensemble Scoring]
E --> G
F --> G
G --> H[Final Prediction: SPAM / HAM]

📂 Project Structure



