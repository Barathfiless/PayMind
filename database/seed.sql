-- ============================================================
-- PayMind Seed Data
-- ============================================================

-- ─────────────────────────────────────────
-- Users
-- ─────────────────────────────────────────
INSERT INTO users (id, email, full_name, phone, password_hash, risk_profile, monthly_income, account_balance) VALUES
('a1b2c3d4-0001-0001-0001-000000000001', 'alice@paymind.io', 'Alice Johnson', '+1-555-0101', crypt('password123', gen_salt('bf')), 'LOW', 8500.00, 12450.50),
('a1b2c3d4-0002-0002-0002-000000000002', 'bob@paymind.io', 'Bob Martinez', '+1-555-0102', crypt('password123', gen_salt('bf')), 'MEDIUM', 6200.00, 3820.75),
('a1b2c3d4-0003-0003-0003-000000000003', 'carol@paymind.io', 'Carol Chen', '+1-555-0103', crypt('password123', gen_salt('bf')), 'HIGH', 4500.00, 980.20);

-- ─────────────────────────────────────────
-- Behavioral Profiles
-- ─────────────────────────────────────────
INSERT INTO behavioral_profiles (user_id, avg_transaction_amount, max_transaction_amount, avg_daily_transactions, common_categories, common_locations, typical_hours) VALUES
('a1b2c3d4-0001-0001-0001-000000000001', 145.50, 2500.00, 4.2, '["groceries","utilities","entertainment"]', '["New York","Brooklyn"]', '[9,12,18,20]'),
('a1b2c3d4-0002-0002-0002-000000000002', 87.30, 1200.00, 2.8, '["food","transport","shopping"]', '["Los Angeles","Santa Monica"]', '[8,13,19]'),
('a1b2c3d4-0003-0003-0003-000000000003', 210.00, 4000.00, 6.5, '["gambling","crypto","luxury"]', '["Las Vegas","Miami"]', '[0,2,22,23]');

-- ─────────────────────────────────────────
-- Budgets
-- ─────────────────────────────────────────
INSERT INTO budgets (user_id, category, monthly_limit, spent_amount, period_start, period_end) VALUES
('a1b2c3d4-0001-0001-0001-000000000001', 'groceries', 500.00, 312.40, '2026-05-01', '2026-05-31'),
('a1b2c3d4-0001-0001-0001-000000000001', 'entertainment', 200.00, 185.00, '2026-05-01', '2026-05-31'),
('a1b2c3d4-0002-0002-0002-000000000002', 'food', 400.00, 298.50, '2026-05-01', '2026-05-31'),
('a1b2c3d4-0002-0002-0002-000000000002', 'transport', 150.00, 67.20, '2026-05-01', '2026-05-31'),
('a1b2c3d4-0003-0003-0003-000000000003', 'shopping', 1000.00, 987.00, '2026-05-01', '2026-05-31');

-- ─────────────────────────────────────────
-- Agent Rules
-- ─────────────────────────────────────────
INSERT INTO agent_rules (rule_name, rule_type, condition_json, action, priority) VALUES
('High Value Transaction', 'THRESHOLD', '{"field": "amount", "operator": "gt", "value": 5000}', 'REJECT', 10),
('Budget Exceeded Alert', 'THRESHOLD', '{"field": "budget_utilization", "operator": "gt", "value": 0.95}', 'DELAY', 20),
('Unusual Location', 'LOCATION', '{"field": "location", "operator": "not_in", "value": "common_locations"}', 'FLAG', 30),
('Late Night Transaction', 'TEMPORAL', '{"field": "hour", "operator": "between", "value": [0, 5]}', 'DELAY', 40),
('Duplicate Payment Pattern', 'PATTERN', '{"field": "recipient", "operator": "duplicate_in_minutes", "value": 5}', 'REJECT', 5),
('Fraud Probability High', 'BEHAVIORAL', '{"field": "fraud_probability", "operator": "gt", "value": 0.85}', 'REJECT', 1),
('Split Large Payments', 'THRESHOLD', '{"field": "amount", "operator": "between", "value": [1000, 5000]}', 'SPLIT', 50),
('Reroute Low Balance', 'BEHAVIORAL', '{"field": "balance_ratio", "operator": "lt", "value": 0.1}', 'REROUTE', 60);

-- ─────────────────────────────────────────
-- Sample Transactions
-- ─────────────────────────────────────────
INSERT INTO transactions (user_id, idempotency_key, amount, currency, recipient, category, payment_method, description, location, status) VALUES
('a1b2c3d4-0001-0001-0001-000000000001', 'txn-seed-001', 45.99, 'USD', 'Whole Foods Market', 'groceries', 'CREDIT_CARD', 'Weekly grocery run', 'New York', 'EXECUTED'),
('a1b2c3d4-0001-0001-0001-000000000001', 'txn-seed-002', 199.00, 'USD', 'Netflix Premium', 'entertainment', 'DEBIT_CARD', 'Annual subscription', 'New York', 'DELAYED'),
('a1b2c3d4-0002-0002-0002-000000000002', 'txn-seed-003', 1500.00, 'USD', 'Unknown Vendor XYZ', 'shopping', 'CREDIT_CARD', 'Online purchase', 'Lagos', 'REJECTED'),
('a1b2c3d4-0002-0002-0002-000000000002', 'txn-seed-004', 28.50, 'USD', 'Uber Eats', 'food', 'WALLET', 'Dinner delivery', 'Los Angeles', 'EXECUTED'),
('a1b2c3d4-0003-0003-0003-000000000003', 'txn-seed-005', 4999.99, 'USD', 'Crypto Exchange', 'crypto', 'NET_BANKING', 'Bitcoin purchase', 'Miami', 'SPLIT'),
('a1b2c3d4-0001-0001-0001-000000000001', 'txn-seed-006', 89.00, 'USD', 'Amazon Prime', 'shopping', 'CREDIT_CARD', 'Online shopping', 'Brooklyn', 'APPROVED'),
('a1b2c3d4-0002-0002-0002-000000000002', 'txn-seed-007', 12.99, 'USD', 'Spotify', 'entertainment', 'DEBIT_CARD', 'Music subscription', 'Los Angeles', 'EXECUTED'),
('a1b2c3d4-0003-0003-0003-000000000003', 'txn-seed-008', 8500.00, 'USD', 'Foreign Wire', 'transfer', 'NET_BANKING', 'International transfer', 'Unknown', 'REJECTED');
