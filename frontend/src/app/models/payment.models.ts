export interface Transaction {
  id?: string;
  userId: string;
  idempotencyKey: string;
  amount: number;
  currency: string;
  recipient: string;
  category: string;
  paymentMethod: string;
  description: string;
  location: string;
  status: TransactionStatus;
  initiatedAt: string;
  executedAt?: string;
  createdAt: string;
}

export type TransactionStatus =
  | 'PENDING' | 'APPROVED' | 'DELAYED' | 'SPLIT'
  | 'REROUTED' | 'REJECTED' | 'EXECUTED' | 'FAILED';

export interface DecisionLog {
  id: string;
  transactionId: string;
  userId: string;
  decisionType: DecisionType;
  confidenceScore: number;
  riskScore: number;
  behavioralScore: number;
  fraudProbability: number;
  reasonCodes: string[];
  explanation: {
    summary: string;
    risk_factors: RiskFactor[];
    behavioral_insights: string[];
    feature_contributions: Record<string, number>;
    decision_rationale: string;
  };
  modelVersion: string;
  processingTimeMs: number;
  createdAt: string;
}

export type DecisionType = 'APPROVE' | 'DELAY' | 'SPLIT' | 'REROUTE' | 'REJECT';

export interface RiskFactor {
  factor: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  description: string;
  value?: any;
  threshold?: any;
}

export interface PaymentRequest {
  userId: string;
  amount: number;
  currency: string;
  recipient: string;
  category: string;
  paymentMethod: string;
  description?: string;
  location?: string;
  idempotencyKey?: string;
  accountBalance?: number;
  monthlyIncome?: number;
  avgTransactionAmount?: number;
  budgetUtilization?: number;
  transactionHour?: number;
  isNewRecipient?: boolean;
  recentTransactionCount?: number;
}

export interface PaymentResponse {
  transactionId?: string;
  decision: DecisionType;
  confidenceScore: number;
  riskScore: number;
  fraudProbability: number;
  behavioralScore: number;
  reasonCodes: string[];
  explanation: Record<string, any>;
  recommendedAction: string;
  processingTimeMs: number;
  status: string;
  message: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  riskProfile: 'LOW' | 'MEDIUM' | 'HIGH';
  monthlyIncome: number;
  accountBalance: number;
  isActive: boolean;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  monthlyLimit: number;
  spentAmount: number;
  alertThreshold: number;
  periodStart: string;
  periodEnd: string;
  isActive: boolean;
}

export interface DashboardStats {
  totalTransactions: number;
  approvals: number;
  rejections: number;
  delays: number;
  splits: number;
  reroutes: number;
  approvalRate: number;
  avgRiskScore: number;
  fraudDetected: number;
  costSaved: number;
}

export interface DecisionStats {
  [key: string]: number;
  total: number;
  approvals: number;
  rejections: number;
  delays: number;
  splits: number;
  reroutes: number;
  approval_rate: number;
}
