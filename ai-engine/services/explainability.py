"""
PayMind AI Engine – Explainability Service
Generates human-readable explanations for AI decisions (XAI)
"""
from typing import Dict, Any, List
from schemas import PaymentRequest, DecisionType


class ExplainabilityService:
    """
    Produces Explainable AI (XAI) outputs for every decision:
    - Risk factor breakdown
    - Behavioral insight summary
    - Natural language reason
    """

    def __init__(self, risk_model, behavior_model):
        self.risk_model = risk_model
        self.behavior_model = behavior_model

    def explain(
        self,
        payment: PaymentRequest,
        risk_result: Dict,
        behavior_result: Dict,
        decision: DecisionType
    ) -> Dict[str, Any]:

        risk_factors = self._build_risk_factors(payment, risk_result)
        behavioral_insights = self._build_behavioral_insights(payment, behavior_result)
        summary = self._build_natural_language_summary(decision, risk_result, behavior_result, payment)
        feature_contributions = self._get_feature_contributions(risk_result)

        return {
            "summary": summary,
            "risk_factors": risk_factors,
            "behavioral_insights": behavioral_insights,
            "feature_contributions": feature_contributions,
            "decision_rationale": self._get_decision_rationale(decision)
        }

    def _build_risk_factors(self, payment: PaymentRequest, risk_result: Dict) -> List[Dict]:
        factors = []
        feature_values = risk_result.get("feature_values", {})

        if feature_values.get("amount_to_avg_ratio", 1) > 3:
            ratio = feature_values["amount_to_avg_ratio"]
            factors.append({
                "factor": "UNUSUAL_AMOUNT",
                "severity": "HIGH",
                "description": f"Transaction is {ratio:.1f}x higher than your average spending",
                "value": payment.amount,
                "threshold": payment.avg_transaction_amount or 100
            })

        if risk_result.get("fraud_probability", 0) > 0.5:
            factors.append({
                "factor": "FRAUD_SIGNAL",
                "severity": "HIGH" if risk_result["fraud_probability"] > 0.8 else "MEDIUM",
                "description": f"Fraud model flagged this transaction ({risk_result['fraud_probability']*100:.0f}% probability)",
                "value": risk_result["fraud_probability"]
            })

        if feature_values.get("amount_to_balance_ratio", 0) > 0.5:
            bal_ratio = feature_values["amount_to_balance_ratio"]
            factors.append({
                "factor": "HIGH_BALANCE_DRAIN",
                "severity": "MEDIUM",
                "description": f"This transaction consumes {bal_ratio*100:.0f}% of available balance",
                "value": bal_ratio
            })

        if feature_values.get("is_night_hour", 0) == 1:
            factors.append({
                "factor": "LATE_NIGHT_TRANSACTION",
                "severity": "LOW",
                "description": "Transaction initiated during late-night hours (12AM - 6AM)",
                "value": payment.transaction_hour
            })

        if feature_values.get("is_new_recipient", 0) == 1:
            factors.append({
                "factor": "NEW_RECIPIENT",
                "severity": "LOW",
                "description": f"First transaction to '{payment.recipient}'",
                "value": payment.recipient
            })

        if not factors:
            factors.append({
                "factor": "NORMAL_TRANSACTION",
                "severity": "NONE",
                "description": "No significant risk factors detected",
                "value": None
            })

        return factors

    def _build_behavioral_insights(self, payment: PaymentRequest, behavior_result: Dict) -> List[str]:
        insights = behavior_result.get("flags", [])
        individual_scores = behavior_result.get("individual_scores", {})

        if individual_scores.get("location_anomaly", 0) > 0.5:
            insights.append("Location pattern deviation detected from your usual activity zones")
        if individual_scores.get("velocity_anomaly", 0) > 0.5:
            insights.append("Unusual transaction frequency compared to your normal behavior")

        if not insights:
            insights.append("Transaction behavior is consistent with your historical patterns")

        return insights

    def _get_feature_contributions(self, risk_result: Dict) -> Dict[str, float]:
        """Map feature values to their contribution to risk score."""
        feature_values = risk_result.get("feature_values", {})
        contributions = {}

        amount_ratio = feature_values.get("amount_to_avg_ratio", 1)
        contributions["Amount vs Average"] = round(min(amount_ratio / 10, 1.0), 3)
        contributions["Balance Impact"] = round(min(feature_values.get("amount_to_balance_ratio", 0), 1.0), 3)
        contributions["Budget Pressure"] = round(feature_values.get("budget_utilization", 0), 3)
        contributions["New Recipient"] = round(feature_values.get("is_new_recipient", 0) * 0.5, 3)
        contributions["Time of Day Risk"] = round(feature_values.get("is_night_hour", 0) * 0.6, 3)
        contributions["Transaction Velocity"] = round(min(feature_values.get("recent_transaction_count", 0) / 15, 1.0), 3)

        return contributions

    def _build_natural_language_summary(
        self,
        decision: DecisionType,
        risk_result: Dict,
        behavior_result: Dict,
        payment: PaymentRequest
    ) -> str:
        risk_pct = int(risk_result.get("risk_score", 0) * 100)
        fraud_pct = int(risk_result.get("fraud_probability", 0) * 100)
        anomaly_pct = int(behavior_result.get("anomaly_score", 0) * 100)

        messages = {
            DecisionType.APPROVE: f"✅ Payment of ${payment.amount:.2f} to {payment.recipient} approved. Risk level: {risk_pct}% — within acceptable thresholds.",
            DecisionType.REJECT: f"❌ Payment of ${payment.amount:.2f} to {payment.recipient} rejected. Fraud probability: {fraud_pct}%, Risk score: {risk_pct}%. This transaction poses significant financial risk.",
            DecisionType.DELAY: f"⏳ Payment of ${payment.amount:.2f} to {payment.recipient} delayed for 24-hour review. Behavioral anomaly score: {anomaly_pct}%. Awaiting secondary verification.",
            DecisionType.SPLIT: f"🔁 Payment of ${payment.amount:.2f} split into manageable installments. Risk score: {risk_pct}%. Splitting reduces single-event financial exposure.",
            DecisionType.REROUTE: f"🔄 Payment of ${payment.amount:.2f} rerouted to a more suitable payment method. Insufficient balance or method mismatch detected.",
        }
        return messages.get(decision, "Decision generated by PayMind AI Engine.")

    def _get_decision_rationale(self, decision: DecisionType) -> str:
        rationale = {
            DecisionType.APPROVE: "All risk thresholds passed. Transaction behavior consistent with user patterns.",
            DecisionType.REJECT: "One or more critical risk thresholds breached. Transaction blocked to protect user funds.",
            DecisionType.DELAY: "Moderate anomalies detected. Delay allows for additional verification before fund transfer.",
            DecisionType.SPLIT: "Large transaction identified. Splitting reduces cash-flow risk and enables better budget control.",
            DecisionType.REROUTE: "Current payment method not optimal for this transaction. Alternative method recommended.",
        }
        return rationale.get(decision, "Decision based on AI model outputs.")
