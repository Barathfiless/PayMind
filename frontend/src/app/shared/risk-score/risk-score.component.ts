import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-risk-score',
  template: `
    <div class="risk-score-wrap" [class]="riskClass">
      <div class="score-row">
        <span class="score-label">{{ label }}</span>
        <span class="score-value">{{ (score * 100).toFixed(0) }}%</span>
      </div>
      <div class="risk-bar">
        <div class="risk-bar-fill" [style.width.%]="score * 100"></div>
      </div>
    </div>
  `,
  styles: [`
    .risk-score-wrap { width: 100%; }
    .score-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .score-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      font-weight: 600;
    }
    .score-value {
      font-size: 0.75rem;
      font-weight: 700;
      font-family: var(--font-mono);
    }
    .risk-low .score-value  { color: var(--approve-color); }
    .risk-medium .score-value { color: var(--delay-color); }
    .risk-high .score-value  { color: var(--reject-color); }
  `]
})
export class RiskScoreComponent {
  @Input() score: number = 0;
  @Input() label: string = 'Risk Score';

  get riskClass(): string {
    if (this.score < 0.35) return 'risk-low';
    if (this.score < 0.7) return 'risk-medium';
    return 'risk-high';
  }
}
