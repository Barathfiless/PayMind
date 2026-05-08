import { Component, Input } from '@angular/core';
import { DecisionType } from '../../models/payment.models';

@Component({
  selector: 'app-decision-badge',
  template: `
    <span class="badge" [class]="badgeClass">
      <span [innerHTML]="icon"></span> {{ decision }}
    </span>
  `,
  styles: [`
    :host { display: inline-block; }
    .badge {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 8px 14px; border-radius: 4px;
      font-size: 0.8rem; font-weight: 800;
      text-transform: uppercase; letter-spacing: 0.5px;
    }
    .badge-approve { background: #f1f8ee; color: var(--swiggy-green); }
    .badge-reject  { background: #fff5f5; color: #ef4444; }
    .badge-delay   { background: #fffdf2; color: #f59e0b; }
    .badge-split   { background: #f2f7ff; color: #3b82f6; }
    .badge-reroute { background: #f8f4ff; color: #8b5cf6; }
    .badge-pending { background: #f1f1f2; color: var(--swiggy-muted); }
  `]
})
export class DecisionBadgeComponent {
  @Input() decision: string = '';

  get badgeClass(): string {
    const map: Record<string, string> = {
      'APPROVE': 'badge badge-approve',
      'APPROVED': 'badge badge-approve',
      'EXECUTED': 'badge badge-approve',
      'REJECT': 'badge badge-reject',
      'REJECTED': 'badge badge-reject',
      'FAILED': 'badge badge-reject',
      'DELAY': 'badge badge-delay',
      'DELAYED': 'badge badge-delay',
      'SPLIT': 'badge badge-split',
      'REROUTE': 'badge badge-reroute',
      'REROUTED': 'badge badge-reroute',
      'PENDING': 'badge badge-pending',
    };
    return map[this.decision?.toUpperCase()] || 'badge badge-pending';
  }

  get icon(): string {
    const icons: Record<string, string> = {
      'APPROVE': '<i class="fas fa-check"></i>', 'APPROVED': '<i class="fas fa-check"></i>', 'EXECUTED': '<i class="fas fa-check"></i>',
      'REJECT': '<i class="fas fa-xmark"></i>', 'REJECTED': '<i class="fas fa-xmark"></i>', 'FAILED': '<i class="fas fa-xmark"></i>',
      'DELAY': '<i class="fas fa-clock"></i>', 'DELAYED': '<i class="fas fa-clock"></i>',
      'SPLIT': '<i class="fas fa-share-nodes"></i>',
      'REROUTE': '<i class="fas fa-route"></i>', 'REROUTED': '<i class="fas fa-route"></i>',
      'PENDING': '<i class="fas fa-clock-rotate-left"></i>',
    };
    return icons[this.decision?.toUpperCase()] || '•';
  }
}
