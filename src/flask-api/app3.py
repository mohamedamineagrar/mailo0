from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import re
import unidecode
import pandas as pd
from sklearn.base import TransformerMixin
from sentence_transformers import SentenceTransformer

class BERTVectorizer(TransformerMixin):
    def __init__(self, model_name='distilbert-base-nli-mean-tokens'):
        self.model = SentenceTransformer(model_name)
    def fit(self, X, y=None):
        return self
    def transform(self, X):
        return self.model.encode(list(X), show_progress_bar=False)



app = Flask(__name__)
CORS(app)  # Pour autoriser les requêtes cross-origin (optionnel)

def clean_text(text):
    import numpy as np
    if isinstance(text, (list, np.ndarray, pd.Series)):
        return [clean_text(t) for t in text]
    
    text = text.lower()
    text = unidecode.unidecode(text)
    text = re.sub(r"http\S+|www\S+|https\S+", '', text)
    text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text
# Charger le pipeline complet (avec nettoyage intégré)
pipeline = joblib.load("src/flask-api/model/email_classification_bert.pkl")

# pipeline = joblib.load("src/flask-api/model/email_classification_pipeline.pkl")

# @app.route('/predict', methods=['POST'])
# def predict():
#     data = request.get_json()

#     emails = data.get('emails', None)
#     if not emails or not isinstance(emails, list):
#         return jsonify({"error": "Le champ 'emails' doit être une liste non vide."}), 400

#     preds = pipeline.predict(emails)
#     probs = pipeline.predict_proba(emails)
#     class_labels = pipeline.classes_.tolist()

#     results = []
#     for i, email in enumerate(emails):
#         pred_label = preds[i]
#         results.append({
#             "email": email,
#             "prediction": pred_label,
#             "probabilities": dict(zip(class_labels, map(float, probs[i])))
#         })

#     return jsonify({"results": results})
@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()

    emails = data.get('emails', None)
    if not emails or not isinstance(emails, list):
        return jsonify({"error": "Le champ 'emails' doit être une liste non vide."}), 400

    # Nettoyage des emails
    emails_cleaned = clean_text(emails)

    preds = pipeline.predict(emails_cleaned)
    probs = pipeline.predict_proba(emails_cleaned)
    class_labels = pipeline.classes_.tolist()

    results = []
    for i, email in enumerate(emails):
        results.append({
            "email": email,
            "prediction": preds[i],
            "probabilities": dict(zip(class_labels, map(float, probs[i])))
        })

    return jsonify({"results": results})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
