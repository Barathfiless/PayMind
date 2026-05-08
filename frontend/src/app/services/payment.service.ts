import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  PaymentRequest, PaymentResponse, Transaction,
  DecisionLog, DecisionStats, User, Budget
} from '../models/payment.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private orchestratorUrl = environment.orchestratorUrl;
  private decisionUrl     = environment.decisionUrl;
  private transactionUrl  = environment.transactionUrl;
  private userBudgetUrl   = environment.userBudgetUrl;
  private aiEngineUrl     = environment.aiEngineUrl;

  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) {}

  checkConnectivity(url: string): Observable<boolean> {
    return this.http.get(`${url}/health`, { observe: 'response', timeout: 3000 } as any)
      .pipe(
        map(res => true),
        catchError(_ => of(false))
      );
  }

  // ─── Payment Orchestrator ───

  initiatePayment(request: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.orchestratorUrl}/payments/initiate`,
      request,
      { headers: this.headers }
    ).pipe(catchError(this.handleError<PaymentResponse>('initiatePayment', this.mockPaymentResponse(request))));
  }

  getUserTransactions(userId: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.orchestratorUrl}/payments/user/${userId}`)
      .pipe(catchError(_ => of(MOCK_TRANSACTIONS)));
  }

  getTransaction(id: string): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.transactionUrl}/transactions/${id}`)
      .pipe(catchError(this.handleError<Transaction>('getTransaction')));
  }

  // ─── Decision Engine ───

  getDecisionStats(): Observable<DecisionStats> {
    return this.http.get<DecisionStats>(`${this.decisionUrl}/decisions/stats`)
      .pipe(catchError(_ => of(MOCK_DECISION_STATS)));
  }

  getUserDecisions(userId: string): Observable<DecisionLog[]> {
    return this.http.get<DecisionLog[]>(`${this.decisionUrl}/decisions/user/${userId}`)
      .pipe(catchError(_ => of(MOCK_DECISION_LOGS)));
  }

  getDecisionByTransaction(txnId: string): Observable<DecisionLog> {
    return this.http.get<DecisionLog>(`${this.decisionUrl}/decisions/transaction/${txnId}`)
      .pipe(catchError(this.handleError<DecisionLog>('getDecision')));
  }

  // ─── User & Budget ───

  getUser(userId: string): Observable<User> {
    return this.http.get<User>(`${this.userBudgetUrl}/users/${userId}`)
      .pipe(catchError(_ => of(MOCK_USER)));
  }

  getUserBudgets(userId: string): Observable<Budget[]> {
    return this.http.get<Budget[]>(`${this.userBudgetUrl}/users/${userId}/budgets`)
      .pipe(catchError(_ => of(MOCK_BUDGETS)));
  }

  // ─── AI Engine Direct ───

  getAiPerformanceMetrics(): Observable<any> {
    return this.http.get(`${this.aiEngineUrl}/metrics/performance`)
      .pipe(catchError(_ => of(MOCK_AI_METRICS)));
  }

  analyzePayment(request: any): Observable<any> {
    return this.http.post(`${this.aiEngineUrl}/analyze`, request)
      .pipe(catchError(this.handleError('analyzePayment')));
  }

  // ─── Error Handler ───

  private handleError<T>(op = 'operation', fallback?: T) {
    return (error: any): Observable<T> => {
      console.error(`[PaymentService] ${op} failed:`, error);
      return of(fallback as T);
    };
  }

  private mockPaymentResponse(req: PaymentRequest): PaymentResponse {
    const decisions = ['APPROVE', 'DELAY', 'REJECT', 'SPLIT', 'REROUTE'] as const;
    const d = decisions[Math.floor(Math.random() * 3)];
    const id = (typeof crypto !== 'undefined' && crypto.randomUUID) 
      ? crypto.randomUUID() 
      : Math.random().toString(36).substring(2, 15);
      
    return {
      transactionId: id,
      decision: d,
      confidenceScore: 0.87,
      riskScore: 0.34,
      fraudProbability: 0.12,
      behavioralScore: 0.28,
      reasonCodes: ['STANDARD_APPROVAL'],
      explanation: {
        summary: `Payment of $${req.amount} to ${req.recipient} ${d === 'APPROVE' ? 'approved' : 'flagged'}.`
      },
      recommendedAction: 'Processed by PayMind AI Engine',
      processingTimeMs: 42,
      status: d,
      message: 'Mock decision generated'
    };
  }
}

// ─── Mock Data (used when backend is offline) ───

const MOCK_USER: User = {
  id: 'a1b2c3d4-0001-0001-0001-000000000001',
  email: 'alice@paymind.io',
  fullName: 'Alice Johnson',
  phone: '+1-555-0101',
  riskProfile: 'LOW',
  monthlyIncome: 8500,
  accountBalance: 12450.50,
  isActive: true
};

const MOCK_BUDGETS: Budget[] = [
  { id: '1', userId: MOCK_USER.id, category: 'Groceries', monthlyLimit: 500, spentAmount: 312, alertThreshold: 80, periodStart: '2026-05-01', periodEnd: '2026-05-31', isActive: true },
  { id: '2', userId: MOCK_USER.id, category: 'Entertainment', monthlyLimit: 200, spentAmount: 185, alertThreshold: 80, periodStart: '2026-05-01', periodEnd: '2026-05-31', isActive: true },
  { id: '3', userId: MOCK_USER.id, category: 'Transport', monthlyLimit: 300, spentAmount: 120, alertThreshold: 80, periodStart: '2026-05-01', periodEnd: '2026-05-31', isActive: true },
  { id: '4', userId: MOCK_USER.id, category: 'Dining', monthlyLimit: 400, spentAmount: 230, alertThreshold: 80, periodStart: '2026-05-01', periodEnd: '2026-05-31', isActive: true },
];

const MOCK_DECISION_STATS: DecisionStats = {
  total: 14821,
  approvals: 10874,
  rejections: 2145,
  delays: 1102,
  splits: 512,
  reroutes: 188,
  approval_rate: 0.7337
};

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'txn-001', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-001', amount: 45.99, currency: 'USD', recipient: 'Whole Foods Market', category: 'groceries', paymentMethod: 'CREDIT_CARD', description: 'Weekly grocery run', location: 'New York', status: 'EXECUTED', initiatedAt: '2026-05-01T09:14:22Z', createdAt: '2026-05-01T09:14:22Z' },
  { id: 'txn-002', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-002', amount: 199.00, currency: 'USD', recipient: 'Netflix Premium', category: 'entertainment', paymentMethod: 'DEBIT_CARD', description: 'Annual subscription', location: 'New York', status: 'DELAYED', initiatedAt: '2026-05-01T20:32:10Z', createdAt: '2026-05-01T20:32:10Z' },
  { id: 'txn-003', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-003', amount: 1500.00, currency: 'USD', recipient: 'Unknown Vendor XYZ', category: 'shopping', paymentMethod: 'CREDIT_CARD', description: 'Online purchase', location: 'Lagos', status: 'REJECTED', initiatedAt: '2026-05-01T02:17:45Z', createdAt: '2026-05-01T02:17:45Z' },
  { id: 'txn-004', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-004', amount: 28.50, currency: 'USD', recipient: 'Uber Eats', category: 'food', paymentMethod: 'WALLET', description: 'Dinner delivery', location: 'Brooklyn', status: 'EXECUTED', initiatedAt: '2026-05-02T19:45:00Z', createdAt: '2026-05-02T19:45:00Z' },
  { id: 'txn-005', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-005', amount: 4999.99, currency: 'USD', recipient: 'Crypto Exchange', category: 'crypto', paymentMethod: 'NET_BANKING', description: 'Bitcoin purchase', location: 'Miami', status: 'SPLIT', initiatedAt: '2026-05-02T14:22:33Z', createdAt: '2026-05-02T14:22:33Z' },
  { id: 'txn-006', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-006', amount: 89.00, currency: 'USD', recipient: 'Amazon Prime', category: 'shopping', paymentMethod: 'CREDIT_CARD', description: 'Online shopping', location: 'New York', status: 'APPROVED', initiatedAt: '2026-05-02T11:08:55Z', createdAt: '2026-05-02T11:08:55Z' },
  { id: 'txn-007', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-007', amount: 12.99, currency: 'USD', recipient: 'Spotify', category: 'entertainment', paymentMethod: 'DEBIT_CARD', description: 'Music subscription', location: 'New York', status: 'EXECUTED', initiatedAt: '2026-05-02T08:00:01Z', createdAt: '2026-05-02T08:00:01Z' },
  { id: 'txn-008', userId: MOCK_USER.id, idempotencyKey: 'txn-seed-008', amount: 8500.00, currency: 'USD', recipient: 'Foreign Wire', category: 'transfer', paymentMethod: 'NET_BANKING', description: 'International wire', location: 'Unknown', status: 'REJECTED', initiatedAt: '2026-05-01T01:33:12Z', createdAt: '2026-05-01T01:33:12Z' },
];

const MOCK_DECISION_LOGS: DecisionLog[] = [
  {
    id: 'dec-001', transactionId: 'txn-003', userId: MOCK_USER.id,
    decisionType: 'REJECT', confidenceScore: 0.94, riskScore: 0.88,
    behavioralScore: 0.91, fraudProbability: 0.87,
    reasonCodes: ['EXTREME_FRAUD_RISK', 'UNUSUAL_LOCATION', 'NEW_RECIPIENT_HIGH_AMOUNT'],
    explanation: {
      summary: '❌ Payment of $1500 to Unknown Vendor XYZ rejected. Fraud probability: 87%, Risk score: 88%.',
      risk_factors: [
        { factor: 'FRAUD_SIGNAL', severity: 'HIGH', description: 'Fraud model flagged this transaction (87% probability)', value: 0.87 },
        { factor: 'UNUSUAL_AMOUNT', severity: 'HIGH', description: 'Transaction 10x higher than average', value: 1500 }
      ],
      behavioral_insights: ['Unusual location: Lagos not in typical locations', 'First transaction to Unknown Vendor XYZ'],
      feature_contributions: { 'Amount vs Average': 0.89, 'New Recipient': 0.5, 'Time of Day Risk': 0.7 },
      decision_rationale: 'One or more critical risk thresholds breached.'
    },
    modelVersion: 'v1.0', processingTimeMs: 38, createdAt: '2026-05-01T02:17:46Z'
  },
  {
    id: 'dec-002', transactionId: 'txn-005', userId: MOCK_USER.id,
    decisionType: 'SPLIT', confidenceScore: 0.82, riskScore: 0.42,
    behavioralScore: 0.35, fraudProbability: 0.22,
    reasonCodes: ['LARGE_AMOUNT_SPLIT_RECOMMENDED'],
    explanation: {
      summary: '🔁 Payment of $4999.99 split into 3 installments of $1666.66 each.',
      risk_factors: [{ factor: 'HIGH_BALANCE_DRAIN', severity: 'MEDIUM', description: 'Transaction consumes 40% of balance', value: 0.4 }],
      behavioral_insights: ['Large transaction detected – splitting recommended for budget safety'],
      feature_contributions: { 'Amount vs Average': 0.62, 'Balance Impact': 0.4 },
      decision_rationale: 'Large transaction identified. Splitting reduces cash-flow risk.'
    },
    modelVersion: 'v1.0', processingTimeMs: 52, createdAt: '2026-05-02T14:22:34Z'
  },
];

const MOCK_AI_METRICS = {
  avg_latency_ms: 45.2,
  fraud_detection_accuracy: 0.9412,
  false_positive_rate: 0.0234,
  decisions_today: 14821,
  model_version: 'v1.0'
};
