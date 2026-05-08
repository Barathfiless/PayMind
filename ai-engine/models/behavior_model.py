"""
PayMind AI Engine – Behavioral Analysis Model
Learns spending patterns and detects anomalies in user behavior
"""
import numpy as np
from collections import defaultdict
from loguru import logger
from typing import Dict, Any, List
from schemas import PaymentRequest


class BehavioralAnalysisModel:
    """
    Behavioral analysis engine that detects anomalies by comparing
    the current transaction against the user's historical behavior profile.
    """

    def __init__(self):
        # In-memory behavioral profiles (production: load from DB/Redis)
        self._profiles: Dict[str, Dict] = {}

    def load_or_train(self):
        """Initialize with default behavioral profiles."""
        logger.info("Loading behavioral analysis model...")
        # Pre-seed with demo user profiles
        self._profiles = {
            "a1b2c3d4-0001-0001-0001-000000000001": {
                "avg_amount": 145.50,
                "std_amount": 89.20,
                "max_amount": 2500.00,
                "typical_hours": [9, 12, 18, 20],
                "common_categories": ["groceries", "utilities", "entertainment"],
                "common_locations": ["New York", "Brooklyn"],
                "avg_daily_count": 4.2,
                "total_transactions": 234
            },
            "a1b2c3d4-0002-0002-0002-000000000002": {
                "avg_amount": 87.30,
                "std_amount": 54.10,
                "max_amount": 1200.00,
                "typical_hours": [8, 13, 19],
                "common_categories": ["food", "transport", "shopping"],
                "common_locations": ["Los Angeles", "Santa Monica"],
                "avg_daily_count": 2.8,
                "total_transactions": 178
            },
            "a1b2c3d4-0003-0003-0003-000000000003": {
                "avg_amount": 210.00,
                "std_amount": 320.50,
                "max_amount": 4000.00,
                "typical_hours": [0, 2, 22, 23],
                "common_categories": ["gambling", "crypto", "luxury"],
                "common_locations": ["Las Vegas", "Miami"],
                "avg_daily_count": 6.5,
                "total_transactions": 89
            }
        }
        logger.info("Behavioral analysis model loaded.")

    def _get_profile(self, user_id: str) -> Dict:
        """Get or create a behavioral profile for a user."""
        if user_id not in self._profiles:
            # Default profile for unknown users
            self._profiles[user_id] = {
                "avg_amount": 100.0,
                "std_amount": 80.0,
                "max_amount": 1000.0,
                "typical_hours": list(range(8, 22)),
                "common_categories": [],
                "common_locations": [],
                "avg_daily_count": 3.0,
                "total_transactions": 0
            }
        return self._profiles[user_id]

    def analyze(self, payment: PaymentRequest) -> Dict[str, Any]:
        """
        Analyze the payment against the user's behavioral profile.
        Returns an anomaly score and specific behavioral flags.
        """
        profile = self._get_profile(payment.user_id)
        flags: List[str] = []
        anomaly_factors: List[float] = []

        # ─── 1. Amount Anomaly ───
        avg = profile["avg_amount"]
        std = profile["std_amount"]
        if std > 0:
            z_score = abs(payment.amount - avg) / std
            amount_anomaly = min(z_score / 6.0, 1.0)  # normalize
        else:
            amount_anomaly = 0.5
        anomaly_factors.append(amount_anomaly)

        if payment.amount > avg * 3:
            flags.append(f"Transaction {payment.amount/avg:.1f}x higher than your average (${avg:.0f})")
        if payment.amount > profile["max_amount"]:
            flags.append(f"Exceeds your historical maximum transaction of ${profile['max_amount']:.0f}")

        # ─── 2. Time Anomaly ───
        hour = payment.transaction_hour or 12
        typical_hours = profile["typical_hours"]
        time_anomaly = 0.0
        if typical_hours:
            min_hour_dist = min(abs(hour - th) for th in typical_hours)
            time_anomaly = min(min_hour_dist / 12.0, 1.0)
        anomaly_factors.append(time_anomaly)

        if hour in range(0, 5) and 0 not in typical_hours:
            flags.append("Unusual transaction time: late night activity detected")

        # ─── 3. Location Anomaly ───
        location_anomaly = 0.0
        common_locations = profile["common_locations"]
        if payment.location and common_locations:
            location_match = any(
                loc.lower() in payment.location.lower() or payment.location.lower() in loc.lower()
                for loc in common_locations
            )
            if not location_match:
                location_anomaly = 0.7
                flags.append(f"Unusual location: '{payment.location}' not in your typical locations")
        anomaly_factors.append(location_anomaly)

        # ─── 4. Category Anomaly ───
        category_anomaly = 0.0
        if payment.category and profile["common_categories"]:
            if payment.category not in profile["common_categories"]:
                category_anomaly = 0.3
                flags.append(f"Uncommon category: '{payment.category}' is not in your typical spending")
        anomaly_factors.append(category_anomaly)

        # ─── 5. New Recipient ───
        recipient_anomaly = 0.5 if payment.is_new_recipient else 0.0
        if payment.is_new_recipient:
            flags.append(f"First transaction to '{payment.recipient}'")
        anomaly_factors.append(recipient_anomaly)

        # ─── 6. Velocity Check ───
        velocity_anomaly = 0.0
        recent_count = payment.recent_transaction_count or 0
        avg_daily = profile["avg_daily_count"]
        if recent_count > avg_daily * 2:
            velocity_anomaly = min((recent_count - avg_daily) / avg_daily, 1.0)
            flags.append(f"High transaction velocity: {recent_count} recent transactions detected")
        anomaly_factors.append(velocity_anomaly)

        # ─── Weighted Anomaly Score ───
        weights = [0.35, 0.15, 0.25, 0.10, 0.10, 0.05]
        anomaly_score = float(np.average(anomaly_factors, weights=weights))
        anomaly_score = round(min(anomaly_score, 1.0), 4)

        return {
            "anomaly_score": anomaly_score,
            "flags": flags,
            "profile_summary": {
                "avg_amount": avg,
                "typical_hours": typical_hours,
                "common_locations": common_locations,
                "total_transactions": profile["total_transactions"]
            },
            "individual_scores": {
                "amount_anomaly": round(amount_anomaly, 4),
                "time_anomaly": round(time_anomaly, 4),
                "location_anomaly": round(location_anomaly, 4),
                "category_anomaly": round(category_anomaly, 4),
                "recipient_anomaly": round(recipient_anomaly, 4),
                "velocity_anomaly": round(velocity_anomaly, 4)
            }
        }

    def update_profile(self, user_id: str, payment: PaymentRequest):
        """Update user's behavioral profile with new transaction data."""
        profile = self._get_profile(user_id)
        n = profile["total_transactions"]
        # Running mean update
        profile["avg_amount"] = (profile["avg_amount"] * n + payment.amount) / (n + 1)
        profile["total_transactions"] = n + 1
        if payment.transaction_hour:
            if payment.transaction_hour not in profile["typical_hours"]:
                profile["typical_hours"].append(payment.transaction_hour)
                profile["typical_hours"] = sorted(set(profile["typical_hours"]))[-10:]
        logger.debug(f"Updated behavioral profile for user {user_id}")

    def get_user_profile(self, user_id: str) -> Dict:
        """Return the behavioral profile for a user."""
        return self._get_profile(user_id)
