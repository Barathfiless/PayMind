import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../services/payment.service';
import { DecisionStats, Transaction } from '../../models/payment.models';
import { MOCK_TRANSACTIONS } from '../../services/payment.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="page-content fade-in" style="padding-top: 0;">

      <!-- Swiggy Hero (System Status Flow) -->
      <div class="hero-section" style="padding: 64px 24px 48px;">
        <div class="system-flow">
          <div class="flow-node">
            <div class="node-icon" [class.success]="status.frontend"><i class="fas fa-desktop"></i></div>
            <div class="node-label">Frontend</div>
            <div class="node-status" *ngIf="status.frontend"><i class="fas fa-circle-check"></i> Connected</div>
            <div class="node-status offline" *ngIf="!status.frontend"><i class="fas fa-circle-xmark"></i> Offline</div>
          </div>
          <div class="flow-connector" [class.active]="status.frontend && status.database"></div>
          <div class="flow-node">
            <div class="node-icon" [class.success]="status.database"><i class="fas fa-database"></i></div>
            <div class="node-label">Database</div>
            <div class="node-status" *ngIf="status.database"><i class="fas fa-circle-check"></i> Connected</div>
            <div class="node-status offline" *ngIf="!status.database"><i class="fas fa-circle-xmark"></i> Offline</div>
          </div>
          <div class="flow-connector" [class.active]="status.database && status.ai"></div>
          <div class="flow-node">
            <div class="node-icon" [class.success]="status.ai"><i class="fas fa-brain"></i></div>
            <div class="node-label">AI Engine</div>
            <div class="node-status" *ngIf="status.ai"><i class="fas fa-circle-check"></i> Connected</div>
            <div class="node-status offline" *ngIf="!status.ai"><i class="fas fa-circle-xmark"></i> Offline</div>
          </div>
          <div class="flow-connector" [class.active]="status.ai && status.backend"></div>
          <div class="flow-node">
            <div class="node-icon" [class.success]="status.backend"><i class="fas fa-server"></i></div>
            <div class="node-label">Backend</div>
            <div class="node-status" *ngIf="status.backend"><i class="fas fa-circle-check"></i> Connected</div>
            <div class="node-status offline" *ngIf="!status.backend"><i class="fas fa-circle-xmark"></i> Offline</div>
          </div>
        </div>
      </div>

      <!-- Header (Hidden or Refined) -->
      <div class="page-header" style="margin-top: 20px;">
        <div>
          <h2 class="page-title" style="font-size: 1.75rem;">Dashboard Overview</h2>
          <p class="page-subtitle">Real-time performance metrics</p>
        </div>
        <div class="header-actions">
          <div class="live-banner">
            <div class="live-dot"></div>
            <span>Live · {{ currentTime }}</span>
          </div>
          <a routerLink="/new-payment" class="btn btn-primary">
            <i class="fas fa-bolt"></i> NEW PAYMENT
          </a>
        </div>
      </div>

      <!-- KPI Stats -->
      <div class="stats-grid" style="margin-bottom: 48px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px;">
        <div class="stat-card">
          <div class="stat-title" style="font-size: 1.25rem; font-weight: 900; color: var(--swiggy-text);">AI Decisions</div>
          <div class="stat-sub" style="font-size: 0.8rem; color: var(--swiggy-muted); font-weight: 700; margin-bottom: 24px; text-transform: uppercase;">Engine Volume</div>
          <div class="stat-value" style="font-size: 2.25rem; font-weight: 900; color: var(--swiggy-text);">{{ stats?.total | number }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-title" style="font-size: 1.25rem; font-weight: 900; color: var(--swiggy-text);">Approval Rate</div>
          <div class="stat-sub" style="font-size: 0.8rem; color: var(--swiggy-muted); font-weight: 700; margin-bottom: 24px; text-transform: uppercase;">Success Metric</div>
          <div class="stat-value" style="font-size: 2.25rem; font-weight: 900; color: var(--swiggy-green);">{{ (stats?.approval_rate || 0) * 100 | number:'1.1-1' }}%</div>
        </div>

        <div class="stat-card">
          <div class="stat-title" style="font-size: 1.25rem; font-weight: 900; color: var(--swiggy-text);">Security Ops</div>
          <div class="stat-sub" style="font-size: 0.8rem; color: var(--swiggy-muted); font-weight: 700; margin-bottom: 24px; text-transform: uppercase;">Threat Control</div>
          <div class="stat-value" style="font-size: 2.25rem; font-weight: 900; color: var(--swiggy-text);">{{ stats?.rejections | number }}</div>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="dashboard-grid">

        <!-- Decision Distribution -->
        <div class="card">
          <div class="section-header">
            <div class="section-title">
              <i class="fas fa-brain"></i> AI Decision Distribution
            </div>
          </div>
          <div class="decision-bars" *ngIf="stats">
            <div class="dbar-row">
              <span class="dbar-label"><i class="fas fa-check"></i> Approve</span>
              <div class="dbar-track">
                <div class="dbar-fill approve" [style.width.%]="getPercent('approvals')"></div>
              </div>
              <span class="dbar-count">{{ stats.approvals | number }}</span>
            </div>
            <div class="dbar-row">
              <span class="dbar-label"><i class="fas fa-times"></i> Reject</span>
              <div class="dbar-track">
                <div class="dbar-fill reject" [style.width.%]="getPercent('rejections')"></div>
              </div>
              <span class="dbar-count">{{ stats.rejections | number }}</span>
            </div>
            <div class="dbar-row">
              <span class="dbar-label"><i class="fas fa-clock"></i> Delay</span>
              <div class="dbar-track">
                <div class="dbar-fill delay" [style.width.%]="getPercent('delays')"></div>
              </div>
              <span class="dbar-count">{{ stats.delays | number }}</span>
            </div>
            <div class="dbar-row">
              <span class="dbar-label"><i class="fas fa-share-nodes"></i> Split</span>
              <div class="dbar-track">
                <div class="dbar-fill split" [style.width.%]="getPercent('splits')"></div>
              </div>
              <span class="dbar-count">{{ stats.splits | number }}</span>
            </div>
            <div class="dbar-row">
              <span class="dbar-label"><i class="fas fa-route"></i> Reroute</span>
              <div class="dbar-track">
                <div class="dbar-fill reroute" [style.width.%]="getPercent('reroutes')"></div>
              </div>
              <span class="dbar-count">{{ stats.reroutes | number }}</span>
            </div>
          </div>
        </div>

        <!-- AI Model Performance -->
        <div class="card">
          <div class="section-header">
            <div class="section-title">
              <i class="fas fa-robot"></i> AI Model Performance
            </div>
          </div>
          <div class="metric-rows">
            <div class="metric-row">
              <div class="metric-info">
                <span class="metric-name">Fraud Detection Accuracy</span>
                <span class="metric-sub">XGBoost Classifier</span>
              </div>
              <div class="metric-bar-wrap">
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 94.1%; background: var(--approve-color);"></div>
                </div>
                <span class="metric-pct" style="color: var(--approve-color);">94.1%</span>
              </div>
            </div>
            <div class="metric-row">
              <div class="metric-info">
                <span class="metric-name">False Positive Rate</span>
                <span class="metric-sub">Isolation Forest</span>
              </div>
              <div class="metric-bar-wrap">
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 2.3%; background: var(--reject-color);"></div>
                </div>
                <span class="metric-pct" style="color: var(--approve-color);">2.3%</span>
              </div>
            </div>
            <div class="metric-row">
              <div class="metric-info">
                <span class="metric-name">Behavioral Anomaly Detection</span>
                <span class="metric-sub">Behavioral Model</span>
              </div>
              <div class="metric-bar-wrap">
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 91.8%; background: var(--accent-cyan);"></div>
                </div>
                <span class="metric-pct" style="color: var(--accent-cyan);">91.8%</span>
              </div>
            </div>
            <div class="metric-row">
              <div class="metric-info">
                <span class="metric-name">Decision Latency SLA</span>
                <span class="metric-sub">Target: &lt;100ms</span>
              </div>
              <div class="metric-bar-wrap">
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 97%; background: var(--approve-color);"></div>
                </div>
                <span class="metric-pct" style="color: var(--approve-color);">97%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="card" style="margin-top: 24px;">
        <div class="section-header">
          <div class="section-title">
              <i class="fas fa-credit-card"></i> Recent Transactions
          </div>
          <a routerLink="/transactions" class="btn btn-secondary btn-sm">View All →</a>
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Recipient</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Method</th>
                <th>Decision</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let txn of recentTransactions">
                <td>
                  <div style="font-weight: 600;">{{ txn.recipient }}</div>
                  <div class="td-mono">{{ txn.location }}</div>
                </td>
                <td style="font-weight: 700; font-family: var(--font-mono);">
                  {{ txn.currency }} {{ txn.amount | number:'1.2-2' }}
                </td>
                <td>
                  <span class="category-chip">{{ txn.category }}</span>
                </td>
                <td class="td-mono">{{ txn.paymentMethod | titlecase }}</td>
                <td><app-decision-badge [decision]="txn.status"></app-decision-badge></td>
                <td class="td-mono">{{ txn.initiatedAt | date:'MMM d, HH:mm' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Kafka Event Flow -->
      <div class="card" style="margin-top: 24px;">
        <div class="section-header">
          <div class="section-title">
              <i class="fas fa-bolt"></i> Kafka Event Flow
          </div>
          <span class="live-banner" style="margin: 0;">
            <div class="live-dot"></div> Streaming
          </span>
        </div>
        <div class="kafka-flow">
          <div class="flow-step active">
            <div class="flow-icon"><i class="fas fa-credit-card"></i></div>
            <div class="flow-label">Payment Request</div>
            <div class="flow-sub">User Initiated</div>
          </div>
          <div class="flow-arrow">→</div>
          <div class="flow-step active">
            <div class="flow-icon"><i class="fas fa-envelope-open-text"></i></div>
            <div class="flow-label">payment_initiated</div>
            <div class="flow-sub">Kafka Topic</div>
          </div>
          <div class="flow-arrow">→</div>
          <div class="flow-step active">
            <div class="flow-icon"><i class="fas fa-brain"></i></div>
            <div class="flow-label">AI Processing</div>
            <div class="flow-sub">Risk + Behavior</div>
          </div>
          <div class="flow-arrow">→</div>
          <div class="flow-step active">
            <div class="flow-icon"><i class="fas fa-paper-plane"></i></div>
            <div class="flow-label">decision_generated</div>
            <div class="flow-sub">Kafka Topic</div>
          </div>
          <div class="flow-arrow">→</div>
          <div class="flow-step active">
            <div class="flow-icon"><i class="fas fa-circle-check"></i></div>
            <div class="flow-label">Execution</div>
            <div class="flow-sub">Final Action</div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .header-actions { display: flex; align-items: center; gap: 12px; }
    .live-banner {
      display: flex; align-items: center; gap: 8px;
      padding: 6px 12px; background: #f1f8ee;
      border-radius: 8px; font-size: 0.7rem; color: var(--accent-green);
      font-weight: 700;
    }

    .stat-icon { font-size: 1.4rem; margin-bottom: 12px; color: var(--accent-main); }
    
    .dashboard-grid { display: grid; grid-template-columns: 1fr 340px; gap: 24px; }
    
    .system-flow {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0;
      margin: 0 auto;
      max-width: 1000px;
    }
    .flow-node {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      width: 140px;
    }
    .node-icon {
      width: 60px;
      height: 60px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
      border: 2px solid rgba(255,255,255,0.4);
      transition: all 0.3s ease;
    }
    .node-icon.success {
      background: white;
      color: var(--swiggy-orange);
      border-color: white;
      box-shadow: 0 0 20px rgba(255,255,255,0.3);
    }
    .node-label {
      font-size: 1.1rem;
      font-weight: 800;
      color: white;
      letter-spacing: -0.5px;
    }
    .node-status {
      font-size: 0.75rem;
      font-weight: 700;
      color: rgba(255,255,255,0.9);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .node-status.offline {
      color: rgba(255,255,255,0.6);
    }
    
    .flow-connector {
      flex: 1;
      height: 3px;
      background: rgba(255,255,255,0.2);
      margin-top: -55px; /* Align with center of icon */
      border-radius: 2px;
      transition: all 0.3s ease;
    }
    .flow-connector.active {
      background: white;
      box-shadow: 0 0 10px rgba(255,255,255,0.5);
    }
    
    .decision-bars { display: flex; flex-direction: column; gap: 16px; }
    .dbar-row { display: flex; align-items: center; gap: 12px; }
    .dbar-label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); min-width: 90px; }
    .dbar-track { flex: 1; height: 8px; background: var(--bg-secondary); border-radius: 4px; overflow: hidden; }
    .dbar-fill { height: 100%; border-radius: 4px; transition: width 1s cubic-bezier(.2,.5,.5,1); }
    .dbar-fill.approve { background: var(--accent-green); }
    .dbar-fill.reject  { background: var(--accent-main); }
    .dbar-fill.delay   { background: var(--accent-yellow); }
    .dbar-fill.split   { background: var(--accent-blue); }
    .dbar-fill.reroute { background: var(--accent-purple); }
    .dbar-count { min-width: 50px; text-align: right; font-size: 0.8rem; font-weight: 700; color: var(--text-primary); }

    .metric-rows { display: flex; flex-direction: column; gap: 20px; }
    .metric-row { display: flex; flex-direction: column; gap: 8px; }
    .metric-info { display: flex; justify-content: space-between; align-items: flex-end; }
    .metric-name { font-size: 0.85rem; font-weight: 700; color: var(--text-primary); }
    .metric-sub { font-size: 0.7rem; color: var(--text-muted); font-weight: 500; }
    .metric-bar-wrap { width: 100%; display: flex; align-items: center; gap: 12px; }
    .metric-bar { flex: 1; height: 6px; background: var(--bg-secondary); border-radius: 3px; overflow: hidden; }
    .metric-fill { height: 100%; border-radius: 3px; transition: width 1.2s cubic-bezier(.2,.5,.5,1); }
    .metric-pct { font-size: 0.8rem; font-weight: 800; color: var(--text-primary); min-width: 40px; text-align: right; }

    .category-chip {
      background: #f1f1f2;
      color: var(--text-secondary);
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .kafka-flow {
      display: flex; align-items: center; justify-content: space-between;
      gap: 12px; padding: 24px 0 12px;
    }
    .flow-step {
      display: flex; flex-direction: column; align-items: center;
      gap: 12px; flex: 1; padding: 20px 16px;
      background: white; border: 1px solid var(--border-light);
      border-radius: var(--radius-md); text-align: center;
      transition: all 0.3s cubic-bezier(.2,.5,.5,1);
    }
    .flow-step.card {
      background: var(--bg-card);
      border-radius: var(--radius-md);
      padding: 24px;
      box-shadow: 0 4px 16px rgba(40, 44, 63, 0.05);
    }
    .flow-step.active {
      border-color: var(--accent-main);
      box-shadow: 0 8px 24px rgba(252, 128, 25, 0.1);
    }
    .flow-icon { font-size: 1.4rem; color: var(--text-muted); }
    .flow-step.active .flow-icon { color: var(--accent-main); }
    .flow-label { font-size: 0.8rem; font-weight: 800; color: var(--text-primary); }
    .flow-sub   { font-size: 0.65rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .flow-arrow {
      color: var(--border); font-size: 1.2rem; font-weight: bold;
    }

    @media (max-width: 1024px) {
      .dashboard-grid { grid-template-columns: 1fr; }
    }
    
    @media (max-width: 768px) {
      .stats-grid { 
        grid-template-columns: 1fr !important; 
        gap: 16px !important;
        margin-bottom: 24px !important;
      }
      .hero-section {
        padding: 32px 16px 32px !important;
        display: flex;
        justify-content: center;
      }
      .system-flow {
        flex-direction: column;
        gap: 24px;
        align-items: center;
        width: 100%;
      }
      .flow-node {
        width: auto;
      }
      .flow-connector {
        display: block !important;
        width: 2px !important;
        height: 24px !important;
        margin: 0 auto !important;
        background: rgba(255,255,255,0.4) !important;
        box-shadow: none !important;
      }
      .flow-connector.active {
        background: white !important;
        box-shadow: 0 0 10px rgba(255,255,255,0.5) !important;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: DecisionStats | null = null;
  recentTransactions: Transaction[] = [];
  aiMetrics: any = null;
  currentTime: string = '';
  private userId = environment.defaultUserId;

  status = { frontend: true, database: false, ai: false, backend: false };

  constructor(private paymentService: PaymentService) {}

  ngOnInit() {
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
    this.loadData();
    this.checkHealth();
  }

  loadData() {
    this.paymentService.getDecisionStats().subscribe(s => this.stats = s);
    this.paymentService.getUserTransactions(this.userId).subscribe(txns => {
      this.recentTransactions = txns.slice(0, 6);
    });
    this.paymentService.getAiPerformanceMetrics().subscribe(m => this.aiMetrics = m);
  }

  checkHealth() {
    this.status.frontend = true; // Code is running!
    
    // Attempt to check connectivity to real services
    this.paymentService.checkConnectivity(environment.orchestratorUrl).subscribe(up => this.status.backend = up);
    this.paymentService.checkConnectivity(environment.aiEngineUrl).subscribe(up => this.status.ai = up);
    
    // For database, we assume it's up if the backend can reach its health/db endpoint
    this.paymentService.checkConnectivity(`${environment.orchestratorUrl}/health/db`).subscribe(up => this.status.database = up);
  }

  updateTime() {
    this.currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  getPercent(field: string): number {
    if (!this.stats || !this.stats['total'] || !this.stats[field]) return 0;
    return (this.stats[field] / this.stats['total']) * 100;
  }
}
