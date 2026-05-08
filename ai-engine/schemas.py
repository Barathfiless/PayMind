"""
PayMind AI Engine – Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum


class DecisionType(str, Enum):
    APPROVE = "APPROVE"
    DELAY = "DELAY"
    SPLIT = "SPLIT"
    REROUTE = "REROUTE"
    REJECT = "REJECT"


class PaymentMethod(str, Enum):
    CREDIT_CARD = "CREDIT_CARD"
    DEBIT_CARD = "DEBIT_CARD"
    UPI = "UPI"
    NET_BANKING = "NET_BANKING"
    WALLET = "WALLET"
    CRYPTO = "CRYPTO"


class PaymentRequest(BaseModel):
    transaction_id: str = Field(default_factory=lambda: str(__import__('uuid').uuid4()))
    user_id: str
    amount: float = Field(gt=0, description="Transaction amount in base currency")
    currency: str = Field(default="USD")
    recipient: str
    category: Optional[str] = None
    payment_method: PaymentMethod = PaymentMethod.CREDIT_CARD
    description: Optional[str] = None
    location: Optional[str] = None
    ip_address: Optional[str] = None
    device_fingerprint: Optional[str] = None
    account_balance: Optional[float] = None
    monthly_income: Optional[float] = None
    avg_transaction_amount: Optional[float] = None
    budget_utilization: Optional[float] = None  # 0.0 - 1.0
    transaction_hour: Optional[int] = None
    is_new_recipient: Optional[bool] = False
    recent_transaction_count: Optional[int] = 0

    class Config:
        json_schema_extra = {
            "example": {
                "transaction_id": "txn-abc123",
                "user_id": "user-001",
                "amount": 1500.00,
                "currency": "USD",
                "recipient": "Amazon Store",
                "category": "shopping",
                "payment_method": "CREDIT_CARD",
                "location": "New York",
                "account_balance": 3820.75,
                "monthly_income": 6200.00,
                "avg_transaction_amount": 87.30,
                "budget_utilization": 0.74,
                "transaction_hour": 14,
                "is_new_recipient": False,
                "recent_transaction_count": 2
            }
        }


class DecisionResponse(BaseModel):
    transaction_id: str
    decision: DecisionType
    confidence_score: float = Field(ge=0, le=1)
    risk_score: float = Field(ge=0, le=1)
    fraud_probability: float = Field(ge=0, le=1)
    behavioral_score: float = Field(ge=0, le=1)
    reason_codes: List[str] = []
    explanation: Dict[str, Any] = {}
    recommended_action: Optional[str] = None
    processing_time_ms: float = 0.0
    model_version: str = "v1.0"


class HealthResponse(BaseModel):
    status: str
    version: str
    models: Dict[str, str]
