"""
PayMind AI Engine – Decision Model
Combines risk scores, behavioral analysis, and rule engine to produce final decision
"""
from loguru import logger
from typing import Dict, Any, List
from schemas import PaymentRequest, DecisionType


class DecisionModel:
    """
    Decision engine that combines:
    1. Hard-coded safety rules (highest priority)
    2. Risk score thresholds
    3. Behavioral anomaly scores
    4. Budget/financial context
    """

    def __init__(self):
        self._rules = self._load_default_rules()

    def _load_default_rules(self) -> List[Dict]:
        return [
            {"id": "R001", "name": "Extreme Fraud Probability", "priority": 1,
             "condition": lambda p, r, f, b, flags: f > 0.90,
             "action": DecisionType.REJECT, "reason": "EXTREME_FRAUD_RISK"},

            {"id": "R002", "name": "Very High Risk Score", "priority": 2,
             "condition": lambda p, r, f, b, flags: r > 0.85,
             "action": DecisionType.REJECT, "reason": "HIGH_RISK_SCORE"},

            {"id": "R003", "name": "Over Budget Limit", "priority": 3,
             "condition": lambda p, r, f, b, flags: (p.budget_utilization or 0) > 1.0,
             "action": DecisionType.REJECT, "reason": "BUDGET_EXCEEDED"},

            {"id": "R004", "name": "Amount Exceeds 3x Average", "priority": 4,
             "condition": lambda p, r, f, b, flags: p.avg_transaction_amount and p.amount > p.avg_transaction_amount * 3,
             "action": DecisionType.DELAY, "reason": "UNUSUAL_AMOUNT"},

            {"id": "R005", "name": "High Behavioral Anomaly", "priority": 5,
             "condition": lambda p, r, f, b, flags: b > 0.75,
             "action": DecisionType.DELAY, "reason": "BEHAVIORAL_ANOMALY"},

            {"id": "R006", "name": "Large Transaction - Split Recommended", "priority": 6,
             "condition": lambda p, r, f, b, flags: p.amount > 1000 and r < 0.5 and f < 0.5,
             "action": DecisionType.SPLIT, "reason": "LARGE_AMOUNT_SPLIT_RECOMMENDED"},

            {"id": "R007", "name": "Low Balance Reroute", "priority": 7,
             "condition": lambda p, r, f, b, flags: (p.account_balance or 9999) < p.amount * 1.1,
             "action": DecisionType.REROUTE, "reason": "INSUFFICIENT_BALANCE"},

            {"id": "R008", "name": "Budget Nearing Limit", "priority": 8,
             "condition": lambda p, r, f, b, flags: (p.budget_utilization or 0) > 0.90,
             "action": DecisionType.DELAY, "reason": "BUDGET_NEAR_LIMIT"},

            {"id": "R009", "name": "New Recipient with High Amount", "priority": 9,
             "condition": lambda p, r, f, b, flags: (p.is_new_recipient or False) and p.amount > 500,
             "action": DecisionType.DELAY, "reason": "NEW_RECIPIENT_HIGH_AMOUNT"},

            {"id": "R010", "name": "Standard Approval", "priority": 999,
             "condition": lambda p, r, f, b, flags: True,
             "action": DecisionType.APPROVE, "reason": "STANDARD_APPROVAL"},
        ]

    def decide(
        self,
        payment: PaymentRequest,
        risk_score: float,
        fraud_probability: float,
        behavioral_score: float,
        behavior_flags: List[str]
    ) -> Dict[str, Any]:
        """Apply rule engine and produce a final decision."""

        triggered_rules = []
        reason_codes = []
        final_decision = DecisionType.APPROVE
        confidence = 0.95

        # Evaluate rules by priority
        for rule in sorted(self._rules, key=lambda r: r["priority"]):
            try:
                if rule["condition"](payment, risk_score, fraud_probability, behavioral_score, behavior_flags):
                    triggered_rules.append(rule)
                    reason_codes.append(rule["reason"])
                    if rule["priority"] < 999:
                        final_decision = rule["action"]
                        break
            except Exception as e:
                logger.warning(f"Rule {rule['id']} evaluation error: {e}")

        # Calculate confidence based on score certainty
        if final_decision == DecisionType.REJECT:
            confidence = 0.85 + (fraud_probability * 0.14)
        elif final_decision == DecisionType.APPROVE:
            confidence = 0.90 - (risk_score * 0.3) - (behavioral_score * 0.1)
        elif final_decision == DecisionType.DELAY:
            confidence = 0.78
        elif final_decision == DecisionType.SPLIT:
            confidence = 0.82
        elif final_decision == DecisionType.REROUTE:
            confidence = 0.75

        confidence = round(min(max(confidence, 0.5), 0.99), 4)

        # Recommended action message
        action_messages = {
            DecisionType.APPROVE: "Transaction approved. Proceeding with payment.",
            DecisionType.DELAY: "Payment delayed 24 hours for review. You will be notified.",
            DecisionType.SPLIT: f"Payment split into 3 installments of ${payment.amount / 3:.2f} each.",
            DecisionType.REROUTE: "Payment rerouted to alternative payment method.",
            DecisionType.REJECT: "Payment blocked due to risk assessment. Contact support if needed."
        }

        logger.info(
            f"Decision: {final_decision} | Rules triggered: {[r['id'] for r in triggered_rules]} "
            f"| Risk: {risk_score:.3f} | Fraud: {fraud_probability:.3f} | Confidence: {confidence:.3f}"
        )

        return {
            "decision": final_decision,
            "confidence": confidence,
            "reason_codes": reason_codes,
            "triggered_rules": [r["id"] for r in triggered_rules],
            "recommended_action": action_messages.get(final_decision, ""),
            "scores": {
                "risk": risk_score,
                "fraud": fraud_probability,
                "behavioral": behavioral_score
            }
        }

    def get_rules(self) -> List[Dict]:
        """Return human-readable rule definitions."""
        return [
            {"id": r["id"], "name": r["name"], "priority": r["priority"],
             "action": r["action"].value, "reason": r["reason"]}
            for r in self._rules
        ]
