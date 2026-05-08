"""
PayMind AI Engine – Risk Detection Model
Uses Isolation Forest (unsupervised) + XGBoost (supervised) for fraud detection
"""
import numpy as np
import joblib
import os
from loguru import logger
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

try:
    import xgboost as xgb
    XGBOOST_AVAILABLE = True
except ImportError:
    XGBOOST_AVAILABLE = False
    logger.warning("XGBoost not available, using Isolation Forest only")

from schemas import PaymentRequest

MODEL_DIR = "/app/model_artifacts"
os.makedirs(MODEL_DIR, exist_ok=True)


class RiskDetectionModel:
    """
    Hybrid risk detection:
    - Isolation Forest: detects anomalous transactions (unsupervised)
    - XGBoost: classifies fraud probability (supervised, trained on synthetic data)
    """

    def __init__(self):
        self.isolation_forest: IsolationForest = None
        self.xgb_model = None
        self.scaler: StandardScaler = StandardScaler()
        self.feature_names = [
            "amount", "amount_to_avg_ratio", "amount_to_balance_ratio",
            "budget_utilization", "recent_transaction_count",
            "is_new_recipient", "transaction_hour", "is_night_hour",
            "is_weekend", "income_ratio"
        ]

    def _extract_features(self, payment: PaymentRequest) -> np.ndarray:
        """Convert payment request into a feature vector."""
        avg_amount = payment.avg_transaction_amount or 100.0
        balance = payment.account_balance or 1000.0
        income = payment.monthly_income or 3000.0

        amount_to_avg_ratio = payment.amount / max(avg_amount, 1)
        amount_to_balance_ratio = payment.amount / max(balance, 1)
        budget_utilization = payment.budget_utilization or 0.5
        recent_txn_count = min(payment.recent_transaction_count or 0, 20)
        is_new_recipient = 1 if payment.is_new_recipient else 0
        hour = payment.transaction_hour or 12
        is_night_hour = 1 if hour in range(0, 6) else 0
        is_weekend = 0  # simplified
        income_ratio = payment.amount / max(income, 1)

        return np.array([[
            payment.amount,
            amount_to_avg_ratio,
            amount_to_balance_ratio,
            budget_utilization,
            recent_txn_count,
            is_new_recipient,
            hour,
            is_night_hour,
            is_weekend,
            income_ratio
        ]])

    def _generate_synthetic_training_data(self, n_samples: int = 5000):
        """Generate synthetic training data for model fitting."""
        np.random.seed(42)

        # Normal transactions (80%)
        n_normal = int(n_samples * 0.8)
        normal_data = np.column_stack([
            np.random.lognormal(4, 1.2, n_normal),          # amount
            np.random.normal(1.0, 0.5, n_normal),            # amount_to_avg_ratio
            np.random.uniform(0.01, 0.5, n_normal),          # amount_to_balance_ratio
            np.random.uniform(0.1, 0.85, n_normal),          # budget_utilization
            np.random.randint(0, 8, n_normal),                # recent_txn_count
            np.random.binomial(1, 0.2, n_normal),             # is_new_recipient
            np.random.randint(7, 22, n_normal),               # transaction_hour
            np.zeros(n_normal),                               # is_night_hour
            np.random.binomial(1, 0.3, n_normal),             # is_weekend
            np.random.uniform(0.01, 0.15, n_normal),          # income_ratio
        ])

        # Anomalous/fraudulent transactions (20%)
        n_fraud = n_samples - n_normal
        fraud_data = np.column_stack([
            np.random.lognormal(7, 1.5, n_fraud),            # very high amounts
            np.random.uniform(5, 30, n_fraud),                # high ratio to avg
            np.random.uniform(0.7, 2.0, n_fraud),             # high balance drain
            np.random.uniform(0.9, 1.2, n_fraud),             # over budget
            np.random.randint(10, 30, n_fraud),               # many recent txns
            np.ones(n_fraud),                                  # always new recipient
            np.random.randint(0, 6, n_fraud),                 # night hours
            np.ones(n_fraud),                                  # night
            np.zeros(n_fraud),
            np.random.uniform(0.3, 2.0, n_fraud),             # high income ratio
        ])

        X = np.vstack([normal_data, fraud_data])
        y = np.array([0] * n_normal + [1] * n_fraud)

        return X, y

    def load_or_train(self):
        """Load saved models or train fresh ones."""
        iso_path = f"{MODEL_DIR}/isolation_forest.pkl"
        scaler_path = f"{MODEL_DIR}/scaler.pkl"

        if os.path.exists(iso_path):
            logger.info("Loading existing Isolation Forest model...")
            self.isolation_forest = joblib.load(iso_path)
            self.scaler = joblib.load(scaler_path)
        else:
            logger.info("Training new Isolation Forest model...")
            X, y = self._generate_synthetic_training_data()
            X_scaled = self.scaler.fit_transform(X)
            self.isolation_forest = IsolationForest(
                n_estimators=200,
                contamination=0.2,
                max_features=0.8,
                random_state=42,
                n_jobs=-1
            )
            self.isolation_forest.fit(X_scaled)
            joblib.dump(self.isolation_forest, iso_path)
            joblib.dump(self.scaler, scaler_path)
            logger.info("Isolation Forest trained and saved.")

        if XGBOOST_AVAILABLE:
            xgb_path = f"{MODEL_DIR}/xgboost_model.json"
            if os.path.exists(xgb_path):
                self.xgb_model = xgb.XGBClassifier()
                self.xgb_model.load_model(xgb_path)
            else:
                logger.info("Training XGBoost fraud detection model...")
                X, y = self._generate_synthetic_training_data(8000)
                X_scaled = self.scaler.transform(X)
                self.xgb_model = xgb.XGBClassifier(
                    n_estimators=300,
                    max_depth=6,
                    learning_rate=0.1,
                    subsample=0.8,
                    colsample_bytree=0.8,
                    eval_metric='logloss',
                    random_state=42
                )
                self.xgb_model.fit(X_scaled, y)
                self.xgb_model.save_model(xgb_path)
                logger.info("XGBoost model trained and saved.")

    def predict(self, payment: PaymentRequest) -> dict:
        """Predict risk and fraud probability for a payment."""
        features = self._extract_features(payment)
        features_scaled = self.scaler.transform(features)

        # Isolation Forest anomaly score (-1 = anomaly, 1 = normal)
        iso_score = self.isolation_forest.decision_function(features_scaled)[0]
        # Normalize to 0-1 risk score (higher = riskier)
        risk_score = float(np.clip(1 - (iso_score + 0.5), 0, 1))

        # XGBoost fraud probability
        fraud_probability = 0.0
        if self.xgb_model is not None:
            fraud_prob_arr = self.xgb_model.predict_proba(features_scaled)
            fraud_probability = float(fraud_prob_arr[0][1])
        else:
            # Fallback: derive from risk score
            fraud_probability = float(min(risk_score * 1.2, 1.0))

        # Combine scores
        combined_risk = (risk_score * 0.4) + (fraud_probability * 0.6)

        return {
            "risk_score": round(combined_risk, 4),
            "fraud_probability": round(fraud_probability, 4),
            "isolation_forest_score": round(risk_score, 4),
            "feature_values": dict(zip(self.feature_names, features[0].tolist()))
        }

    def get_feature_importances(self) -> dict:
        """Return feature importances from XGBoost."""
        if self.xgb_model:
            importances = self.xgb_model.feature_importances_
            return dict(zip(self.feature_names, importances.tolist()))
        return {}
