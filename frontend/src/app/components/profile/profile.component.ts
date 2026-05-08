import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../services/payment.service';
import { User, Budget } from '../../models/payment.models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  template: `
    <div class="page-content fade-in" *ngIf="user">
      <div class="page-header">
        <div>
          <h1 class="page-title"><i class="fas fa-user-circle"></i> User Profile</h1>
          <p class="page-subtitle">Manage your account, risk settings, and budget limits</p>
        </div>
      </div>

      <div class="grid-layout">
        <!-- Main Profile Info -->
        <div class="main-column">
          <div class="card profile-hero">
            <div class="hero-overlay"></div>
            <div class="hero-content">
              <div class="avatar">
                {{ user.fullName.substring(0,1) }}
              </div>
              <div class="hero-text">
                <h2>{{ user.fullName }}</h2>
                <p>{{ user.email }} • {{ user.phone }}</p>
              </div>
              <div class="risk-badge" [class]="'risk-' + user.riskProfile.toLowerCase()">
                {{ user.riskProfile }} RISK
              </div>
            </div>
          </div>

          <!-- Account Stats -->
          <div class="stats-row" style="margin-top: 24px;">
            <div class="card stat-card">
              <span class="stat-lbl">Account Balance</span>
              <span class="stat-val">{{ user.accountBalance | currency }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-lbl">Monthly Income</span>
              <span class="stat-val">{{ user.monthlyIncome | currency }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-lbl">Status</span>
              <span class="stat-val" style="color: var(--approve-color);">ACTIVE</span>
            </div>
          </div>

          <!-- Budgets Section -->
          <div class="section-header" style="margin-top: 40px;">
            <h3>Monthly Budgets</h3>
            <button class="btn btn-secondary btn-sm"><i class="fas fa-plus"></i> Add Budget</button>
          </div>

          <div class="budgets-grid">
            <div class="card budget-card" *ngFor="let budget of budgets">
              <div class="budget-info">
                <div class="budget-cat">
                  <i class="fas" [ngClass]="getCategoryIcon(budget.category)"></i>
                  {{ budget.category }}
                </div>
                <div class="budget-limits">
                  <span class="spent">{{ budget.spentAmount | currency }}</span>
                  <span class="limit">/ {{ budget.monthlyLimit | currency }}</span>
                </div>
              </div>
              <div class="progress-container">
                <div class="progress-bar" 
                     [style.width]="(budget.spentAmount / budget.monthlyLimit | percent)"
                     [ngClass]="getProgressBarClass(budget)">
                </div>
              </div>
              <div class="budget-footer">
                <span class="percent">{{ budget.spentAmount / budget.monthlyLimit | percent }} used</span>
                <span class="remaining">{{ budget.monthlyLimit - budget.spentAmount | currency }} left</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Settings Sidebar -->
        <div class="side-column">
          <div class="card">
            <h3>Account Settings</h3>
            <div class="settings-list">
              <div class="setting-item">
                <div class="setting-info">
                  <span class="title">Two-Factor Auth</span>
                  <span class="desc">Secure your transactions</span>
                </div>
                <div class="toggle active"></div>
              </div>
              <div class="setting-item">
                <div class="setting-info">
                  <span class="title">AI Auto-Approval</span>
                  <span class="desc">For low-risk payments</span>
                </div>
                <div class="toggle"></div>
              </div>
              <div class="setting-item">
                <div class="setting-info">
                  <span class="title">Fraud Alerts</span>
                  <span class="desc">Instant SMS notifications</span>
                </div>
                <div class="toggle active"></div>
              </div>
            </div>
          </div>

          <div class="card" style="margin-top: 24px;">
            <h3>Risk Profile</h3>
            <p class="text-muted" style="font-size: 0.8rem; line-height: 1.5; margin-bottom: 20px;">
              Your risk profile is calculated based on historical spending, income stability, and behavioral patterns.
            </p>
            <div class="risk-meter">
              <div class="meter-track">
                <div class="meter-needle" [style.left]="'25%'"></div>
              </div>
              <div class="meter-labels">
                <span>Low</span>
                <span>Medium</span>
                <span>High</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .grid-layout { display: grid; grid-template-columns: 1fr 300px; gap: 24px; }
    
    .profile-hero {
      position: relative; height: 180px; overflow: hidden;
      display: flex; align-items: flex-end; padding: 30px; border: none;
    }
    .hero-overlay {
      position: absolute; top:0; left:0; right:0; bottom:0;
      background: linear-gradient(135deg, var(--accent-blue) 0%, #1e40af 100%);
      opacity: 0.8; z-index: 1;
    }
    .hero-content {
      position: relative; z-index: 2; display: flex; align-items: center; gap: 24px; width: 100%;
    }
    .avatar {
      width: 80px; height: 80px; border-radius: 20px; background: white;
      color: var(--accent-blue); display: flex; align-items: center; justify-content: center;
      font-size: 2.5rem; font-weight: 900; box-shadow: 0 10px 20px rgba(0,0,0,0.2);
    }
    .hero-text h2 { margin: 0; font-size: 1.8rem; color: white; }
    .hero-text p { margin: 4px 0 0; opacity: 0.8; color: white; }

    .risk-badge {
      margin-left: auto; padding: 8px 16px; border-radius: 30px;
      font-size: 0.75rem; font-weight: 800; letter-spacing: 1px;
      background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3);
    }
    .risk-low { border-color: #4ade80; color: #4ade80; }

    .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .stat-card { text-align: center; padding: 20px; }
    .stat-lbl { display: block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px; }
    .stat-val { font-size: 1.4rem; font-weight: 800; font-family: var(--font-mono); }

    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .section-header h3 { margin: 0; }

    .budgets-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    .budget-card { padding: 20px; transition: transform 0.2s; }
    .budget-card:hover { transform: translateY(-5px); }
    .budget-info { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
    .budget-cat { display: flex; align-items: center; gap: 10px; font-weight: 700; color: var(--text-primary); }
    .budget-cat i { color: var(--accent-blue); width: 20px; text-align: center; }
    .budget-limits { display: flex; flex-direction: column; align-items: flex-end; }
    .spent { font-family: var(--font-mono); font-weight: 800; font-size: 1.1rem; }
    .limit { font-size: 0.75rem; color: var(--text-muted); }

    .progress-container { height: 8px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; }
    .progress-bar { height: 100%; border-radius: 4px; transition: width 0.5s ease-out; }
    .progress-safe { background: var(--approve-color); }
    .progress-warning { background: var(--warning-color); }
    .progress-danger { background: var(--reject-color); }

    .budget-footer { display: flex; justify-content: space-between; margin-top: 10px; font-size: 0.75rem; color: var(--text-muted); }

    .settings-list { display: flex; flex-direction: column; gap: 16px; margin-top: 16px; }
    .setting-item { display: flex; justify-content: space-between; align-items: center; padding: 12px; background: rgba(255,255,255,0.02); border-radius: 12px; }
    .setting-info .title { display: block; font-size: 0.85rem; font-weight: 600; }
    .setting-info .desc { font-size: 0.7rem; color: var(--text-muted); }
    
    .toggle { width: 36px; height: 20px; background: rgba(255,255,255,0.1); border-radius: 10px; position: relative; cursor: pointer; }
    .toggle::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; background: white; border-radius: 50%; transition: 0.2s; }
    .toggle.active { background: var(--accent-blue); }
    .toggle.active::after { left: 18px; }

    .risk-meter { margin-top: 10px; }
    .meter-track { height: 8px; background: linear-gradient(to right, #4ade80, #facc15, #f87171); border-radius: 4px; position: relative; }
    .meter-needle { width: 4px; height: 16px; background: white; border-radius: 2px; position: absolute; top: -4px; box-shadow: 0 0 5px rgba(0,0,0,0.5); }
    .meter-labels { display: flex; justify-content: space-between; margin-top: 8px; font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  budgets: Budget[] = [];

  constructor(private paymentService: PaymentService) {}

  ngOnInit() {
    const userId = environment.defaultUserId;
    
    this.paymentService.getUser(userId).subscribe(u => this.user = u);
    this.paymentService.getUserBudgets(userId).subscribe(b => this.budgets = b);
  }

  getCategoryIcon(cat: string): string {
    const icons: any = {
      'Groceries': 'fa-shopping-basket',
      'Entertainment': 'fa-tv',
      'Transport': 'fa-car',
      'Dining': 'fa-utensils',
      'Shopping': 'fa-bag-shopping',
      'Travel': 'fa-plane'
    };
    return icons[cat] || 'fa-tag';
  }

  getProgressBarClass(budget: Budget): string {
    const usage = budget.spentAmount / budget.monthlyLimit;
    if (usage > 0.9) return 'progress-danger';
    if (usage > 0.75) return 'progress-warning';
    return 'progress-safe';
  }
}
