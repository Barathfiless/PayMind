-- ============================================================
-- PayMind Database Schema
-- PostgreSQL 15 | ACID Compliant
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────
-- USERS TABLE
-- ─────────────────────────────────────────
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    phone           VARCHAR(20),
    password_hash   TEXT NOT NULL,
    risk_profile    VARCHAR(50) DEFAULT 'MEDIUM' CHECK (risk_profile IN ('LOW', 'MEDIUM', 'HIGH')),
    monthly_income  DECIMAL(15, 2) DEFAULT 0.00,
    account_balance DECIMAL(15, 2) DEFAULT 0.00,
    is_active       BOOLEAN DEFAULT TRUE,
    jwt_token       TEXT,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- BUDGETS TABLE
-- ─────────────────────────────────────────
CREATE TABLE budgets (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category        VARCHAR(100) NOT NULL,
    monthly_limit   DECIMAL(15, 2) NOT NULL,
    spent_amount    DECIMAL(15, 2) DEFAULT 0.00,
    alert_threshold DECIMAL(5, 2)  DEFAULT 80.00, -- percentage
    period_start    DATE NOT NULL,
    period_end      DATE NOT NULL,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- TRANSACTIONS TABLE
-- ─────────────────────────────────────────
CREATE TABLE transactions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    idempotency_key     VARCHAR(255) UNIQUE NOT NULL,
    amount              DECIMAL(15, 2) NOT NULL,
    currency            VARCHAR(10) DEFAULT 'USD',
    recipient           VARCHAR(255) NOT NULL,
    category            VARCHAR(100),
    payment_method      VARCHAR(50) CHECK (payment_method IN ('CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING', 'WALLET', 'CRYPTO')),
    description         TEXT,
    location            VARCHAR(255),
    ip_address          INET,
    device_fingerprint  VARCHAR(255),
    status              VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'DELAYED', 'SPLIT', 'REROUTED', 'REJECTED', 'EXECUTED', 'FAILED')),
    initiated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    executed_at         TIMESTAMP WITH TIME ZONE,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- DECISION LOGS TABLE
-- ─────────────────────────────────────────
CREATE TABLE decision_logs (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id      UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL REFERENCES users(id),
    decision_type       VARCHAR(50) NOT NULL CHECK (decision_type IN ('APPROVE', 'DELAY', 'SPLIT', 'REROUTE', 'REJECT')),
    confidence_score    DECIMAL(5, 4) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    risk_score          DECIMAL(5, 4) NOT NULL CHECK (risk_score >= 0 AND risk_score <= 1),
    behavioral_score    DECIMAL(5, 4) CHECK (behavioral_score >= 0 AND behavioral_score <= 1),
    fraud_probability   DECIMAL(5, 4) CHECK (fraud_probability >= 0 AND fraud_probability <= 1),
    reason_codes        JSONB DEFAULT '[]',
    explanation         JSONB DEFAULT '{}',
    model_version       VARCHAR(50) DEFAULT 'v1.0',
    processing_time_ms  INTEGER,
    kafka_topic         VARCHAR(255),
    kafka_offset        BIGINT,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- AGENT RULES TABLE
-- ─────────────────────────────────────────
CREATE TABLE agent_rules (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_name       VARCHAR(255) NOT NULL,
    rule_type       VARCHAR(50) CHECK (rule_type IN ('THRESHOLD', 'PATTERN', 'BEHAVIORAL', 'TEMPORAL', 'LOCATION')),
    condition_json  JSONB NOT NULL,
    action          VARCHAR(50) NOT NULL CHECK (action IN ('APPROVE', 'DELAY', 'SPLIT', 'REROUTE', 'REJECT', 'FLAG')),
    priority        INTEGER DEFAULT 100,
    is_active       BOOLEAN DEFAULT TRUE,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- PAYMENT SPLITS TABLE
-- ─────────────────────────────────────────
CREATE TABLE payment_splits (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id  UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    split_amount    DECIMAL(15, 2) NOT NULL,
    split_method    VARCHAR(50),
    split_date      TIMESTAMP WITH TIME ZONE,
    status          VARCHAR(50) DEFAULT 'PENDING',
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- BEHAVIORAL PROFILES TABLE
-- ─────────────────────────────────────────
CREATE TABLE behavioral_profiles (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    avg_transaction_amount  DECIMAL(15, 2) DEFAULT 0.00,
    max_transaction_amount  DECIMAL(15, 2) DEFAULT 0.00,
    avg_daily_transactions  DECIMAL(8, 2)  DEFAULT 0.00,
    common_categories       JSONB DEFAULT '[]',
    common_locations        JSONB DEFAULT '[]',
    typical_hours           JSONB DEFAULT '[]',
    anomaly_count           INTEGER DEFAULT 0,
    last_updated            TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- AUDIT LOG TABLE
-- ─────────────────────────────────────────
CREATE TABLE audit_logs (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(100) NOT NULL,
    entity_id   UUID NOT NULL,
    action      VARCHAR(50) NOT NULL,
    old_values  JSONB,
    new_values  JSONB,
    performed_by UUID REFERENCES users(id),
    ip_address  INET,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_initiated_at ON transactions(initiated_at DESC);
CREATE INDEX idx_transactions_idempotency_key ON transactions(idempotency_key);

CREATE INDEX idx_decision_logs_transaction_id ON decision_logs(transaction_id);
CREATE INDEX idx_decision_logs_user_id ON decision_logs(user_id);
CREATE INDEX idx_decision_logs_decision_type ON decision_logs(decision_type);
CREATE INDEX idx_decision_logs_created_at ON decision_logs(created_at DESC);

CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_agent_rules_priority ON agent_rules(priority);
CREATE INDEX idx_agent_rules_active ON agent_rules(is_active);
CREATE INDEX idx_behavioral_profiles_user_id ON behavioral_profiles(user_id);

-- ─────────────────────────────────────────
-- TRIGGERS: updated_at auto-update
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_budgets_updated_at BEFORE UPDATE ON budgets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_agent_rules_updated_at BEFORE UPDATE ON agent_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
