import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaymentService } from '../../services/payment.service';
import { PaymentResponse, PaymentRequest } from '../../models/payment.models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-new-payment',
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title"><i class="fas fa-bolt"></i> Initiate Payment</h1>
          <p class="page-subtitle">Every payment is evaluated by the AI Decision Engine before execution</p>
        </div>
      </div>

      <div class="payment-grid">
        <!-- Payment Form -->
        <div class="card">
          <div class="section-title" style="margin-bottom: 24px;">
            <i class="fas fa-credit-card"></i> Payment Details
          </div>

          <form [formGroup]="paymentForm" (ngSubmit)="submitPayment()">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Recipient *</label>
                <input class="form-control" formControlName="recipient" placeholder="Amazon, Netflix, John Doe..." />
              </div>

              <div class="form-group">
                <label class="form-label">Amount (USD) *</label>
                <input class="form-control" type="number" formControlName="amount" placeholder="0.00" min="0.01" step="0.01"/>
              </div>

              <div class="form-group">
                <label class="form-label">Category</label>
                <div class="custom-select" (click)="toggleDropdown('category')" [class.open]="dropdowns['category']">
                  <div class="select-header">
                    <span>{{ paymentForm.get('category')?.value || 'Select category' | titlecase }}</span>
                    <i class="fas fa-chevron-down"></i>
                  </div>
                  <div class="select-options" *ngIf="dropdowns['category']">
                    <div class="option" *ngFor="let opt of categories" (click)="selectOption('category', opt.value)">
                      {{ opt.label }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Payment Method *</label>
                <div class="custom-select" (click)="toggleDropdown('paymentMethod')" [class.open]="dropdowns['paymentMethod']">
                  <div class="select-header">
                    <span>{{ formatMethod(paymentForm.get('paymentMethod')?.value) || 'Select method' }}</span>
                    <i class="fas fa-chevron-down"></i>
                  </div>
                  <div class="select-options" *ngIf="dropdowns['paymentMethod']">
                    <div class="option" *ngFor="let opt of paymentMethods" (click)="selectOption('paymentMethod', opt.value)">
                      {{ opt.label }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Location</label>
                <input class="form-control" formControlName="location" placeholder="New York, London..." />
              </div>

              <div class="form-group">
                <label class="form-label">Description</label>
                <input class="form-control" formControlName="description" placeholder="Optional note..." />
              </div>
            </div>

            <!-- AI Context Panel -->
            <div class="ai-context">
              <div class="context-title"><i class="fas fa-brain"></i> AI Context (Optional)</div>
              <div class="context-subtitle">Providing context improves decision accuracy</div>
              <div class="form-grid" style="margin-top: 16px;">
                <div class="form-group">
                  <label class="form-label">Account Balance ($)</label>
                  <input class="form-control" type="number" formControlName="accountBalance" placeholder="12450.50"/>
                </div>
                <div class="form-group">
                  <label class="form-label">Monthly Income ($)</label>
                  <input class="form-control" type="number" formControlName="monthlyIncome" placeholder="6200"/>
                </div>
                <div class="form-group">
                  <label class="form-label">Avg Transaction ($)</label>
                  <input class="form-control" type="number" formControlName="avgTransactionAmount" placeholder="87.30"/>
                </div>
                <div class="form-group">
                  <label class="form-label">Budget Used (%)</label>
                  <input class="form-control" type="number" formControlName="budgetUtilization" placeholder="74" min="0" max="100"/>
                </div>
              </div>
              <div style="display: flex; gap: 24px; margin-top: 12px; flex-wrap: wrap;">
                <label class="toggle-label">
                  <input type="checkbox" formControlName="isNewRecipient" />
                  <span>New Recipient</span>
                </label>
              </div>
            </div>

            <div style="margin-top: 24px; display: flex; gap: 12px;">
              <button type="submit" class="btn btn-primary btn-lg" [disabled]="submitting || paymentForm.invalid">
                <span *ngIf="!submitting"><i class="fas fa-brain"></i> Analyze & Process</span>
                <span *ngIf="submitting">
                  <span class="spinner" style="width:18px;height:18px;display:inline-block;"></span>
                  AI Processing...
                </span>
              </button>
              <button type="button" class="btn btn-secondary" (click)="resetForm()">Reset</button>
            </div>
          </form>
        </div>

        <!-- Decision Result -->
        <div class="card" *ngIf="decisionResult">
          <div class="decision-result" [class]="'decision-' + decisionResult.decision.toLowerCase()">
            <div class="result-header">
              <div class="result-emoji" [innerHTML]="decisionEmoji"></div>
              <div>
                <div class="result-decision">{{ decisionResult.decision }}</div>
                <div class="result-msg">{{ decisionResult.message }}</div>
              </div>
            </div>

            <div class="result-action">{{ decisionResult.recommendedAction }}</div>

            <!-- Scores -->
            <div class="scores-grid">
              <div class="score-box">
                <div class="score-val" [style.color]="riskColor(decisionResult.riskScore)">
                  {{ (decisionResult.riskScore * 100) | number:'1.0-0' }}%
                </div>
                <div class="score-name">Risk Score</div>
              </div>
              <div class="score-box">
                <div class="score-val" [style.color]="riskColor(decisionResult.fraudProbability)">
                  {{ (decisionResult.fraudProbability * 100) | number:'1.0-0' }}%
                </div>
                <div class="score-name">Fraud Prob</div>
              </div>
              <div class="score-box">
                <div class="score-val" [style.color]="riskColor(decisionResult.behavioralScore)">
                  {{ (decisionResult.behavioralScore * 100) | number:'1.0-0' }}%
                </div>
                <div class="score-name">Behavioral</div>
              </div>
              <div class="score-box">
                <div class="score-val" style="color: var(--accent-blue);">
                  {{ (decisionResult.confidenceScore * 100) | number:'1.0-0' }}%
                </div>
                <div class="score-name">Confidence</div>
              </div>
            </div>

            <!-- Reason Codes -->
            <div class="reason-codes" *ngIf="decisionResult.reasonCodes?.length">
              <div class="reason-title">Reason Codes</div>
              <div class="codes-list">
                <span class="code-chip" *ngFor="let code of decisionResult.reasonCodes">{{ code }}</span>
              </div>
            </div>

            <!-- Explanation Summary -->
            <div class="explanation" *ngIf="decisionResult.explanation && decisionResult.explanation['summary']">
              <div class="explanation-title"><i class="fas fa-rectangle-list"></i> AI Explanation</div>
              <p class="explanation-text">{{ decisionResult.explanation['summary'] }}</p>
            </div>

            <!-- Processing time -->
            <div class="processing-time">
              <i class="fas fa-bolt-lightning"></i> Processed in {{ decisionResult.processingTimeMs | number:'1.1-1' }}ms
              <span class="txn-id td-mono">TXN: {{ decisionResult.transactionId?.substring(0, 8) }}...</span>
            </div>
          </div>
        </div>

        <!-- AI Info Card (when no result yet) -->
        <div class="card" *ngIf="!decisionResult">
          <div class="section-title" style="margin-bottom: 20px;">
              <i class="fas fa-robot"></i> How AI Evaluates Your Payment
          </div>
          <div class="ai-steps">
            <div class="ai-step">
              <div class="step-num">1</div>
              <div>
                <div class="step-title">Risk Detection</div>
                <div class="step-desc">Isolation Forest + XGBoost analyze transaction features for fraud signals</div>
              </div>
            </div>
            <div class="ai-step">
              <div class="step-num">2</div>
              <div>
                <div class="step-title">Behavioral Analysis</div>
                <div class="step-desc">Compares against your historical spending patterns, locations, and timing</div>
              </div>
            </div>
            <div class="ai-step">
              <div class="step-num">3</div>
              <div>
                <div class="step-title">Decision Engine</div>
                <div class="step-desc">Rule engine + ML scores combine to generate final decision</div>
              </div>
            </div>
            <div class="ai-step">
              <div class="step-num">4</div>
              <div>
                <div class="step-title">Explainable AI</div>
                <div class="step-desc">Every decision includes reason codes, risk factors, and behavioral insights</div>
              </div>
            </div>
          </div>

          <div class="possible-decisions">
            <div class="pd-title">Possible Outcomes</div>
            <div class="pd-list">
              <div class="pd-item approve"><i class="fas fa-check"></i> Approve — Safe transaction, execute immediately</div>
              <div class="pd-item delay"><i class="fas fa-clock"></i> Delay — Moderate risk, hold for 24h review</div>
              <div class="pd-item split"><i class="fas fa-share-nodes"></i> Split — Large amount, break into installments</div>
              <div class="pd-item reroute"><i class="fas fa-route"></i> Reroute — Change payment method for safety</div>
              <div class="pd-item reject"><i class="fas fa-xmark"></i> Reject — High risk, block transaction</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

    /* Custom Select */
    .custom-select {
      position: relative;
      cursor: pointer;
      user-select: none;
    }
    .select-header {
      background: #ffffff;
      border: 1px solid #d4d5d9;
      border-radius: 4px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--swiggy-text);
      transition: all 0.2s;
    }
    .custom-select.open .select-header {
      border-color: var(--swiggy-orange);
      box-shadow: 0 4px 12px rgba(40, 44, 63, 0.08);
    }
    .select-header i {
      font-size: 0.8rem;
      color: #93959f;
      transition: transform 0.2s;
    }
    .custom-select.open .select-header i { transform: rotate(180deg); }

    .select-options {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      width: 100%;
      background: white;
      border: 1px solid #f1f1f2;
      border-radius: 8px;
      box-shadow: 0 10px 30px rgba(40, 44, 63, 0.12);
      z-index: 100;
      padding: 8px 0;
      max-height: 300px;
      overflow-y: auto;
    }
    .option {
      padding: 12px 20px;
      font-size: 0.95rem;
      font-weight: 600;
      color: #686b78;
      transition: all 0.2s;
    }
    .option:hover {
      background: #f9f9f9;
      color: var(--swiggy-orange);
    }

    .ai-context {
      margin-top: 32px;
      padding: 24px;
      background: white;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
    }
    .context-title { font-size: 1rem; font-weight: 800; color: var(--text-primary); margin-bottom: 4px; }
    .context-subtitle { font-size: 0.8rem; color: var(--text-secondary); }

    .toggle-label {
      display: flex; align-items: center; gap: 10px;
      font-size: 0.85rem; color: var(--text-primary); font-weight: 700;
      cursor: pointer;
    }
    .toggle-label input { accent-color: var(--swiggy-orange); width: 18px; height: 18px; }

    /* Decision Result */
    .decision-result { border-radius: var(--radius-md); padding: 32px; border: none; background: white; box-shadow: var(--shadow-card); }
    .decision-approve { border-top: 6px solid var(--swiggy-green); }
    .decision-reject  { border-top: 6px solid #ef4444; }
    .decision-delay   { border-top: 6px solid #f59e0b; }
    .decision-split   { border-top: 6px solid #3b82f6; }
    .decision-reroute { border-top: 6px solid #8b5cf6; }

    .result-header { display: flex; align-items: center; gap: 20px; margin-bottom: 32px; }
    .result-emoji { font-size: 2.5rem; color: var(--swiggy-orange); }
    .result-decision { font-size: 1.75rem; font-weight: 900; color: var(--text-primary); letter-spacing: -0.5px; }
    .result-msg { font-size: 0.9rem; color: var(--text-secondary); margin-top: 4px; font-weight: 600; }
    
    .result-action {
      font-size: 0.95rem; color: var(--text-primary); font-weight: 700;
      padding: 20px; background: var(--bg-secondary);
      border-radius: 8px; margin-bottom: 32px;
    }

    .scores-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 32px; }
    .score-box { text-align: left; padding: 20px; background: white; border: 1px solid var(--border-light); border-radius: 8px; }
    .score-val { font-size: 1.5rem; font-weight: 900; color: var(--text-primary); }
    .score-name { font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; font-weight: 800; }

    .reason-codes { margin-bottom: 32px; }
    .reason-title { font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; font-weight: 800; margin-bottom: 12px; }
    .codes-list { display: flex; flex-wrap: wrap; gap: 10px; }
    .code-chip {
      font-size: 0.75rem; padding: 6px 14px;
      background: white; color: var(--text-primary);
      border: 1px solid var(--border); border-radius: 4px;
      font-weight: 800;
    }

    .explanation { background: var(--bg-secondary); border-radius: 8px; padding: 20px; margin-bottom: 32px; }
    .explanation-title { font-size: 0.9rem; font-weight: 900; color: var(--text-primary); margin-bottom: 8px; }
    .explanation-text { font-size: 0.9rem; color: var(--text-secondary); line-height: 1.6; font-weight: 600; }

    .processing-time {
      display: flex; align-items: center; justify-content: space-between;
      font-size: 0.75rem; color: var(--text-muted); font-weight: 700;
    }

    /* AI Steps */
    .ai-steps { display: flex; flex-direction: column; gap: 24px; margin-bottom: 40px; }
    .ai-step { display: flex; align-items: flex-start; gap: 20px; }
    .step-num {
      width: 24px; height: 24px; flex-shrink: 0;
      background: var(--swiggy-text);
      border-radius: 4px;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.8rem; font-weight: 900; color: white;
    }
    .step-title { font-size: 1rem; font-weight: 900; color: var(--swiggy-text); margin-bottom: 4px; }
    .step-desc  { font-size: 0.85rem; color: var(--swiggy-muted); line-height: 1.5; font-weight: 600; }

    .pd-title { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: var(--text-secondary); margin-bottom: 12px; }
    .pd-list { display: flex; flex-direction: column; gap: 8px; }
    .pd-item { padding: 12px 16px; border-radius: 4px; font-size: 0.85rem; font-weight: 600; border: 1px solid var(--border-light); }
    .pd-item.approve { color: var(--accent-green); background: #f1f8ee; }
    .pd-item.delay   { color: var(--accent-yellow); background: #fffdf2; }
    .pd-item.split   { color: var(--accent-blue); background: #f2f7ff; }
    .pd-item.reroute { color: var(--accent-purple); background: #f8f4ff; }
    .pd-item.reject  { color: var(--accent-red); background: #fff5f5; }

    @media (max-width: 1024px) {
      .payment-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class NewPaymentComponent implements OnInit {
  paymentForm!: FormGroup;
  submitting = false;
  decisionResult: PaymentResponse | null = null;

  dropdowns: { [key: string]: boolean } = { category: false, paymentMethod: false };
  
  categories = [
    { label: 'Groceries', value: 'groceries' },
    { label: 'Entertainment', value: 'entertainment' },
    { label: 'Food & Dining', value: 'food' },
    { label: 'Transport', value: 'transport' },
    { label: 'Shopping', value: 'shopping' },
    { label: 'Utilities', value: 'utilities' },
    { label: 'Healthcare', value: 'healthcare' },
    { label: 'Crypto', value: 'crypto' },
    { label: 'Transfer', value: 'transfer' },
    { label: 'Other', value: 'other' }
  ];

  paymentMethods = [
    { label: 'Credit Card', value: 'CREDIT_CARD' },
    { label: 'Debit Card', value: 'DEBIT_CARD' },
    { label: 'UPI', value: 'UPI' },
    { label: 'Net Banking', value: 'NET_BANKING' },
    { label: 'Wallet', value: 'WALLET' },
    { label: 'Crypto', value: 'CRYPTO' }
  ];

  constructor(private fb: FormBuilder, private paymentService: PaymentService) {}

  toggleDropdown(key: string) {
    this.dropdowns[key] = !this.dropdowns[key];
    // Close other
    Object.keys(this.dropdowns).forEach(k => {
      if (k !== key) this.dropdowns[k] = false;
    });
  }

  selectOption(key: string, val: string) {
    this.paymentForm.get(key)?.setValue(val);
    this.dropdowns[key] = false;
  }

  formatMethod(m: string): string {
    return (m || '').replace(/_/g, ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  }

  ngOnInit() {
    this.paymentForm = this.fb.group({
      recipient: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      currency: ['USD'],
      category: [''],
      paymentMethod: ['CREDIT_CARD', Validators.required],
      location: [''],
      description: [''],
      accountBalance: [null],
      monthlyIncome: [null],
      avgTransactionAmount: [null],
      budgetUtilization: [null],
      isNewRecipient: [false],
    });
  }

  submitPayment() {
    if (this.paymentForm.invalid) return;
    this.submitting = true;
    this.decisionResult = null;

    const v = this.paymentForm.value;
    const request: PaymentRequest = {
      userId: environment.defaultUserId,
      amount: +v.amount,
      currency: v.currency,
      recipient: v.recipient,
      category: v.category,
      paymentMethod: v.paymentMethod,
      description: v.description,
      location: v.location,
      accountBalance: v.accountBalance ? +v.accountBalance : undefined,
      monthlyIncome: v.monthlyIncome ? +v.monthlyIncome : undefined,
      avgTransactionAmount: v.avgTransactionAmount ? +v.avgTransactionAmount : undefined,
      budgetUtilization: v.budgetUtilization ? +v.budgetUtilization / 100 : undefined,
      transactionHour: new Date().getHours(),
      isNewRecipient: v.isNewRecipient,
      recentTransactionCount: Math.floor(Math.random() * 5),
      idempotencyKey: `txn-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
    };

    this.paymentService.initiatePayment(request).subscribe({
      next: (res) => {
        this.decisionResult = res;
        this.submitting = false;
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  resetForm() {
    this.paymentForm.reset({ currency: 'USD', paymentMethod: 'CREDIT_CARD', isNewRecipient: false });
    this.decisionResult = null;
  }

  get decisionEmoji(): string {
    const map: Record<string, string> = {
      APPROVE: '<i class="fas fa-check"></i>', 
      REJECT: '<i class="fas fa-xmark"></i>', 
      DELAY: '<i class="fas fa-clock"></i>', 
      SPLIT: '<i class="fas fa-share-nodes"></i>', 
      REROUTE: '<i class="fas fa-route"></i>'
    };
    return map[this.decisionResult?.decision || ''] || '<i class="fas fa-robot"></i>';
  }

  riskColor(score: number): string {
    if (score < 0.35) return 'var(--approve-color)';
    if (score < 0.7)  return 'var(--delay-color)';
    return 'var(--reject-color)';
  }
}
