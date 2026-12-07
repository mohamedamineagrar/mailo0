# Mailo

Mailo is an NLP email-classification prototype. It reads Gmail messages through Google OAuth, sends email text to a Flask prediction service, and displays predicted categories in a Next.js dashboard. The dashboard also exports classification results to CSV.

## Project structure

- [Next.js dashboard](src/app/page.tsx) displays messages and classification results.
- [Gmail API routes](src/app/api/gmail) fetch mail using the Gmail read-only scope.
- [Prediction proxy](src/app/api/predict/route.js) forwards requests to Flask on port `5000`.
- [Flask service](src/flask-api/app3.py) loads the classifier and returns predictions.

## Local setup

Create a Google OAuth client, enable the Gmail API, and register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Create a root `.env.local` file with these settings:

```dotenv
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_generated_session_secret
```

Install the frontend dependencies and start Next.js:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Classifier setup

The Flask service expects `src/flask-api/model/email_classification_bert.pkl`, which is missing from the repository. The repository contains a differently named model artifact. Predictions require the matching trained pipeline and a Python environment compatible with it.

With that pipeline and environment available, run `python src/flask-api/app3.py` from the repository root. The service imports Flask, Flask-CORS, joblib, pandas, scikit-learn, Sentence Transformers, and Unidecode.
