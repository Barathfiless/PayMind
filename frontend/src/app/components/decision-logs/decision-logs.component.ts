import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../services/payment.service';
import { DecisionLog } from '../../models/payment.models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-decision-logs',
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title"><i class="fas fa-brain"></i> Decision Logs</h1>
          <p class="page-subtitle">Historical audit trail of all AI-generated payment decisions</p>
        </div>
      </div>

      <div class="grid-layout">
        <!-- Decision Feed -->
        <div class="main-column">
          <div class="card" *ngFor="let dec of decisionLogs" style="margin-bottom: 20px;">
            <div class="decision-header">
              <div class="dec-info">
                <app-decision-badge [decision]="dec.decisionType"></app-decision-badge>
                <span class="dec-id">ID: {{ dec.id }}</span>
                <span class="dec-time">{{ dec.createdAt | date:'MMM d, HH:mm:ss' }}</span>
              </div>
              <div class="dec-stats">
                <div class="mini-stat">
                  <span class="stat-lbl">Risk</span>
                  <span class="stat-val" [style.color]="getRiskColor(dec.riskScore)">{{ dec.riskScore | percent }}</span>
                </div>
                <div class="mini-stat">
                  <span class="stat-lbl">Confidence</span>
                  <span class="stat-val">{{ dec.confidenceScore | percent }}</span>
                </div>
              </div>
            </div>

            <div class="decision-body">
              <p class="explanation-summary">{{ dec.explanation.summary }}</p>
              
              <div class="details-section">
                <h4>Risk Factors</h4>
                <div class="factor-list">
                  <div class="factor-item" *ngFor="let factor of dec.explanation.risk_factors">
                    <span class="severity-dot" [class]="'sev-' + factor.severity.toLowerCase()"></span>
                    <span class="factor-desc">{{ factor.description }}</span>
                  </div>
                </div>
              </div>

              <div class="details-section" *ngIf="dec.explanation.behavioral_insights?.length">
                <h4>Behavioral Insights</h4>
                <ul class="insights-list">
                  <li *ngFor="let insight of dec.explanation.behavioral_insights">
                    <i class="fas fa-info-circle"></i> {{ insight }}
                  </li>
                </ul>
              </div>
            </div>

            <div class="decision-footer">
              <span class="model-ver"><i class="fas fa-microchip"></i> Model: {{ dec.modelVersion }}</span>
              <span class="proc-time"><i class="fas fa-bolt"></i> Latency: {{ dec.processingTimeMs }}ms</span>
            </div>
          </div>

          <div class="empty-state" *ngIf="decisionLogs.length === 0">
            <div class="empty-state-icon"><i class="fas fa-file-lines"></i></div>
            <p>No decision logs found for your account.</p>
          </div>
        </div>

        <!-- AI Performance Sidebar -->
        <div class="side-column">
          <div class="card">
            <h3>AI Engine Performance</h3>
            <div class="ai-metric">
              <div class="metric-row">
                <span>Avg Latency</span>
                <span class="metric-val">{{ aiMetrics.avg_latency_ms }}ms</span>
              </div>
              <div class="metric-bar"><div class="bar-fill" [style.width]="'45%'"></div></div>
            </div>
            <div class="ai-metric">
              <div class="metric-row">
                <span>Accuracy</span>
                <span class="metric-val">{{ aiMetrics.fraud_detection_accuracy | percent:'1.1-2' }}</span>
              </div>
              <div class="metric-bar"><div class="bar-fill" [style.width]="'94%'" style="background: var(--approve-color);"></div></div>
            </div>
            <div class="ai-metric">
              <div class="metric-row">
                <span>False Positives</span>
                <span class="metric-val">{{ aiMetrics.false_positive_rate | percent:'1.1-2' }}</span>
              </div>
              <div class="metric-bar"><div class="bar-fill" [style.width]="'5%'" style="background: var(--reject-color);"></div></div>
            </div>
            <hr style="opacity: 0.1; margin: 20px 0;">
            <div class="ai-status">
              <span class="status-dot online"></span>
              <span>AI Core: v1.2.4-Production</span>
            </div>
          </div>

          <div class="card" style="margin-top: 24px;">
            <h3>Decision Distribution</h3>
            <!-- Placeholder for Chart -->
            <div class="chart-placeholder">
              <div class="chart-bar" style="height: 80%; background: var(--approve-color);"></div>
              <div class="chart-bar" style="height: 30%; background: var(--reject-color);"></div>
              <div class="chart-bar" style="height: 45%; background: var(--warning-color);"></div>
              <div class="chart-bar" style="height: 15%; background: var(--accent-blue);"></div>
            </div>
            <div class="chart-legend">
              <span>Approve</span>
              <span>Reject</span>
              <span>Delay</span>
              <span>Split</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .grid-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; }
    
    .decision-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      padding: 16px 20px; border-bottom: 1px solid var(--border);
    }
    .dec-info { display: flex; flex-direction: column; gap: 4px; }
    .dec-id { font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); }
    .dec-time { font-size: 0.75rem; color: var(--text-muted); }
    
    .dec-stats { display: flex; gap: 16px; }
    .mini-stat { display: flex; flex-direction: column; align-items: flex-end; }
    .stat-lbl { font-size: 0.65rem; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.5px; }
    .stat-val { font-weight: 800; font-family: var(--font-mono); font-size: 1.1rem; }

    .decision-body { padding: 20px; }
    .explanation-summary { font-size: 1rem; font-weight: 500; margin-bottom: 20px; color: var(--text-primary); }
    
    .details-section { margin-top: 20px; }
    .details-section h4 { font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); margin-bottom: 10px; letter-spacing: 1px; }
    
    .factor-list { display: flex; flex-direction: column; gap: 8px; }
    .factor-item { display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.03); padding: 8px 12px; border-radius: 8px; }
    .severity-dot { width: 8px; height: 8px; border-radius: 50%; }
    .sev-high { background: var(--reject-color); box-shadow: 0 0 8px var(--reject-color); }
    .sev-medium { background: var(--warning-color); box-shadow: 0 0 8px var(--warning-color); }
    .sev-low { background: var(--approve-color); box-shadow: 0 0 8px var(--approve-color); }
    .factor-desc { font-size: 0.85rem; color: var(--text-secondary); }

    .insights-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
    .insights-list li { font-size: 0.85rem; color: var(--text-secondary); display: flex; align-items: center; gap: 8px; }
    .insights-list li i { color: var(--accent-blue); font-size: 0.75rem; }

    .decision-footer {
      padding: 12px 20px; background: rgba(0,0,0,0.1); border-top: 1px solid var(--border);
      display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-muted);
    }
    .decision-footer i { margin-right: 4px; }

    .ai-metric { margin-top: 16px; }
    .metric-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.85rem; }
    .metric-val { font-weight: 700; font-family: var(--font-mono); }
    .metric-bar { height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; }
    .bar-fill { height: 100%; border-radius: 2px; background: var(--accent-blue); }

    .ai-status { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--text-muted); }
    .status-dot { width: 6px; height: 6px; border-radius: 50%; }
    .status-dot.online { background: var(--approve-color); box-shadow: 0 0 5px var(--approve-color); }

    .chart-placeholder { display: flex; align-items: flex-end; justify-content: space-around; height: 120px; margin-top: 20px; }
    .chart-bar { width: 30px; border-radius: 4px 4px 0 0; }
    .chart-legend { display: flex; justify-content: space-around; margin-top: 10px; font-size: 0.65rem; color: var(--text-muted); }
  `]
})
export class DecisionLogsComponent implements OnInit {
  decisionLogs: DecisionLog[] = [];
  aiMetrics: any = {};

  constructor(private paymentService: PaymentService) {}

  ngOnInit() {
    this.paymentService.getUserDecisions(environment.defaultUserId)
      .subscribe(logs => this.decisionLogs = logs);

    this.paymentService.getAiPerformanceMetrics()
      .subscribe(metrics => this.aiMetrics = metrics);
  }

  getRiskColor(score: number): string {
    if (score > 0.7) return 'var(--reject-color)';
    if (score > 0.4) return 'var(--warning-color)';
    return 'var(--approve-color)';
  }
}
