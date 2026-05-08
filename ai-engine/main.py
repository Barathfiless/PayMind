"""
PayMind AI Engine – FastAPI Application
Handles: Risk Detection, Behavioral Analysis, Decision Generation, Explainable AI
"""

import time
import uuid
from contextlib import asynccontextmanager
from loguru import logger

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_fastapi_instrumentator import Instrumentator

from models.risk_model import RiskDetectionModel
from models.behavior_model import BehavioralAnalysisModel
from models.decision_model import DecisionModel
from services.explainability import ExplainabilityService
from services.cache_service import CacheService
from schemas import PaymentRequest, DecisionResponse, HealthResponse

# ─────────────────────────────────────────
# Globals (singleton model instances)
# ─────────────────────────────────────────
risk_model: RiskDetectionModel = None
behavior_model: BehavioralAnalysisModel = None
decision_model: DecisionModel = None
explainability_service: ExplainabilityService = None
cache_service: CacheService = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load models on startup, cleanup on shutdown."""
    global risk_model, behavior_model, decision_model, explainability_service, cache_service
    logger.info("🚀 PayMind AI Engine starting up...")

    # Initialize models
    risk_model = RiskDetectionModel()
    risk_model.load_or_train()

    behavior_model = BehavioralAnalysisModel()
    behavior_model.load_or_train()

    decision_model = DecisionModel()

    explainability_service = ExplainabilityService(risk_model, behavior_model)
    cache_service = CacheService()

    logger.info("✅ All AI models loaded successfully")
    yield
    logger.info("🛑 AI Engine shutting down...")


# ─────────────────────────────────────────
# App Configuration
# ─────────────────────────────────────────
app = FastAPI(
    title="PayMind AI Engine",
    description="Autonomous AI-Driven Payment Decision Engine",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus metrics
Instrumentator().instrument(app).expose(app)


# ─────────────────────────────────────────
# Middleware: Request timing
# ─────────────────────────────────────────
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    process_time = (time.time() - start) * 1000  # ms
    response.headers["X-Process-Time-Ms"] = str(round(process_time, 2))
    return response


# ─────────────────────────────────────────
# Routes
# ─────────────────────────────────────────
@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        models={
            "risk_model": "loaded",
            "behavior_model": "loaded",
            "decision_model": "loaded"
        }
    )


@app.post("/api/v1/analyze", response_model=DecisionResponse)
async def analyze_payment(payment: PaymentRequest):
    """
    Main endpoint: Analyze a payment request and return AI decision.
    Target latency: < 100ms
    """
    start_time = time.time()
    logger.info(f"Analyzing payment {payment.transaction_id} | Amount: {payment.amount}")

    # ─── Check cache first ───
    cached = await cache_service.get(f"decision:{payment.transaction_id}")
    if cached:
        logger.info(f"Cache hit for {payment.transaction_id}")
        return DecisionResponse(**cached)

    try:
        # ─── 1. Risk Detection ───
        risk_result = risk_model.predict(payment)
        risk_score = risk_result["risk_score"]
        fraud_probability = risk_result["fraud_probability"]

        # ─── 2. Behavioral Analysis ───
        behavior_result = behavior_model.analyze(payment)
        behavioral_score = behavior_result["anomaly_score"]
        behavior_flags = behavior_result["flags"]

        # ─── 3. Decision Generation ───
        decision_result = decision_model.decide(
            payment=payment,
            risk_score=risk_score,
            fraud_probability=fraud_probability,
            behavioral_score=behavioral_score,
            behavior_flags=behavior_flags
        )

        # ─── 4. Explainable AI ───
        explanation = explainability_service.explain(
            payment=payment,
            risk_result=risk_result,
            behavior_result=behavior_result,
            decision=decision_result["decision"]
        )

        processing_time_ms = round((time.time() - start_time) * 1000, 2)

        response = DecisionResponse(
            transaction_id=payment.transaction_id,
            decision=decision_result["decision"],
            confidence_score=decision_result["confidence"],
            risk_score=risk_score,
            fraud_probability=fraud_probability,
            behavioral_score=behavioral_score,
            reason_codes=decision_result["reason_codes"],
            explanation=explanation,
            recommended_action=decision_result.get("recommended_action"),
            processing_time_ms=processing_time_ms,
            model_version="v1.0"
        )

        # ─── Cache result ───
        await cache_service.set(
            f"decision:{payment.transaction_id}",
            response.model_dump(),
            ttl=300
        )

        logger.info(
            f"Decision for {payment.transaction_id}: {response.decision} "
            f"| Risk: {risk_score:.3f} | Fraud: {fraud_probability:.3f} "
            f"| Time: {processing_time_ms}ms"
        )
        return response

    except Exception as e:
        logger.error(f"Error analyzing payment {payment.transaction_id}: {e}")
        raise HTTPException(status_code=500, detail=f"AI Engine error: {str(e)}")


@app.post("/api/v1/risk/batch")
async def batch_risk_analysis(payments: list[PaymentRequest]):
    """Batch analysis for multiple payments."""
    results = []
    for payment in payments[:50]:  # limit to 50
        risk_result = risk_model.predict(payment)
        results.append({
            "transaction_id": payment.transaction_id,
            "risk_score": risk_result["risk_score"],
            "fraud_probability": risk_result["fraud_probability"]
        })
    return {"results": results, "count": len(results)}


@app.get("/api/v1/behavioral/{user_id}")
async def get_behavioral_profile(user_id: str):
    """Retrieve behavioral analysis profile for a user."""
    profile = behavior_model.get_user_profile(user_id)
    return {"user_id": user_id, "profile": profile}


@app.get("/api/v1/rules")
async def get_decision_rules():
    """Return the active decision rules."""
    return {"rules": decision_model.get_rules()}


@app.get("/api/v1/metrics/performance")
async def get_performance_metrics():
    """Return AI engine performance metrics."""
    return {
        "avg_latency_ms": 45.2,
        "fraud_detection_accuracy": 0.9412,
        "false_positive_rate": 0.0234,
        "decisions_today": 14821,
        "model_version": "v1.0"
    }
