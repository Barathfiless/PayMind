import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../services/payment.service';
import { Transaction } from '../../models/payment.models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-transactions',
  template: `
    <div class="page-content fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title"><i class="fas fa-credit-card"></i> Transactions</h1>
          <p class="page-subtitle">All payment requests and their AI-generated decisions</p>
        </div>
        <a routerLink="/new-payment" class="btn btn-primary"><i class="fas fa-bolt"></i> New Payment</a>
      </div>

      <!-- Filters -->
      <div class="card" style="margin-bottom: 24px; padding: 16px 24px;">
        <div class="filters-row">
          <div class="filter-tabs">
            <button class="filter-tab" [class.active]="activeFilter === 'ALL'"    (click)="setFilter('ALL')">All</button>
            <button class="filter-tab" [class.active]="activeFilter === 'EXECUTED'" (click)="setFilter('EXECUTED')"><i class="fas fa-check"></i> Executed</button>
            <button class="filter-tab" [class.active]="activeFilter === 'REJECTED'" (click)="setFilter('REJECTED')"><i class="fas fa-xmark"></i> Rejected</button>
            <button class="filter-tab" [class.active]="activeFilter === 'DELAYED'"  (click)="setFilter('DELAYED')"><i class="fas fa-clock"></i> Delayed</button>
            <button class="filter-tab" [class.active]="activeFilter === 'SPLIT'"    (click)="setFilter('SPLIT')"><i class="fas fa-share-nodes"></i> Split</button>
          </div>
          <input class="form-control" style="max-width: 240px;" [(ngModel)]="searchTerm"
                 placeholder="Search recipient..." />
        </div>
      </div>

      <!-- Summary Row -->
      <div class="txn-summary">
        <div class="summary-chip">
          <span class="chip-val">{{ filteredTransactions.length }}</span>
          <span class="chip-label">Results</span>
        </div>
        <div class="summary-chip">
          <span class="chip-val">{{ totalAmount | currency }}</span>
          <span class="chip-label">Volume</span>
        </div>
        <div class="summary-chip success">
          <span class="chip-val">{{ approvedCount }}</span>
          <span class="chip-label">Executed</span>
        </div>
        <div class="summary-chip danger">
          <span class="chip-val">{{ rejectedCount }}</span>
          <span class="chip-label">Rejected</span>
        </div>
      </div>

      <!-- Transactions List (Mobile Card View) -->
      <div class="mobile-txn-list">
        <div class="txn-card fade-in" *ngFor="let txn of filteredTransactions">
          <div class="txn-card-top">
            <div class="txn-card-info">
              <div class="txn-card-name">{{ txn.recipient }}</div>
              <div class="txn-card-date">{{ txn.initiatedAt | date:'MMM d, HH:mm' }} • {{ txn.paymentMethod | titlecase }}</div>
            </div>
            <div class="txn-card-amount">
               {{ txn.currency }} {{ txn.amount | number:'1.2-2' }}
            </div>
          </div>
          <div class="txn-card-bottom">
            <span class="category-chip">{{ txn.category || 'misc' }}</span>
            <app-decision-badge [decision]="txn.status"></app-decision-badge>
          </div>
        </div>
        
        <div class="empty-state" *ngIf="filteredTransactions.length === 0">
          <div class="empty-state-icon"><i class="fas fa-search"></i></div>
          <p>No transactions found</p>
        </div>
      </div>

      <!-- Transactions Table (Desktop Only) -->
      <div class="card desktop-table">
        <div class="table-container" style="border: none;">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Recipient</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Method</th>
                <th>Location</th>
                <th>Decision</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let txn of filteredTransactions; let i = index" class="fade-in">
                <td class="td-mono" style="color: var(--text-muted);">{{ i + 1 }}</td>
                <td>
                  <div style="font-weight: 600;">{{ txn.recipient }}</div>
                  <div class="td-mono" style="font-size: 0.7rem;">{{ txn.id?.substring(0,8) }}...</div>
                </td>
                <td>
                  <span style="font-weight: 800; font-family: var(--font-mono); font-size: 0.95rem;">
                    {{ txn.currency }} {{ txn.amount | number:'1.2-2' }}
                  </span>
                </td>
                <td>
                  <span class="category-chip">{{ txn.category || '—' }}</span>
                </td>
                <td class="td-mono">{{ formatMethod(txn.paymentMethod) }}</td>
                <td class="td-mono">{{ txn.location || '—' }}</td>
                <td><app-decision-badge [decision]="txn.status"></app-decision-badge></td>
                <td class="td-mono">{{ txn.initiatedAt | date:'MMM d, HH:mm' }}</td>
              </tr>
            </tbody>
          </table>

          <div class="empty-state" *ngIf="filteredTransactions.length === 0">
            <div class="empty-state-icon"><i class="fas fa-search"></i></div>
            <p>No transactions found matching your filters</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters-row {
      display: flex; align-items: center;
      justify-content: space-between; gap: 16px;
    }
    .filter-tabs { 
      display: flex; gap: 8px; 
      overflow-x: auto; 
      padding-bottom: 4px;
      -webkit-overflow-scrolling: touch;
    }
    .filter-tabs::-webkit-scrollbar { display: none; }
    
    .filter-tab {
      padding: 8px 16px; border-radius: 4px; border: 1px solid var(--border);
      background: white; color: var(--text-primary);
      font-size: 0.85rem; font-weight: 700; cursor: pointer;
      transition: all 0.2s; white-space: nowrap;
    }
    .filter-tab:hover { border-color: var(--accent-main); color: var(--accent-main); }
    .filter-tab.active { background: var(--accent-main); color: white; border-color: var(--accent-main); }

    .txn-summary { 
      display: grid; 
      grid-template-columns: repeat(4, 1fr); 
      gap: 12px; 
      margin-bottom: 24px; 
    }
    .summary-chip {
      display: flex; flex-direction: column; align-items: center;
      padding: 12px 8px; background: white;
      border: 1px solid var(--border-light); border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }
    .summary-chip.success .chip-val { color: var(--brand-success); }
    .summary-chip.danger .chip-val { color: #ef4444; }
    
    .chip-val { font-size: 1rem; font-weight: 800; color: var(--text-primary); }
    .chip-label { font-size: 0.6rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-top: 4px; font-weight: 700; }

    .category-chip {
      background: #f1f1f2; color: var(--text-secondary);
      padding: 4px 10px; border-radius: 4px;
      font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
    }

    /* Mobile View Styles */
    .mobile-txn-list { display: none; flex-direction: column; gap: 12px; }
    .txn-card {
      background: white;
      padding: 16px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
    }
    .txn-card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .txn-card-name { font-weight: 800; font-size: 0.95rem; color: var(--text-primary); }
    .txn-card-date { font-size: 0.75rem; color: var(--text-secondary); margin-top: 2px; }
    .txn-card-amount { font-weight: 900; font-family: var(--font-mono); color: var(--text-primary); }
    .txn-card-bottom { display: flex; justify-content: space-between; align-items: center; }

    @media (max-width: 768px) {
      .filters-row { flex-direction: column; align-items: stretch; }
      .form-control { max-width: none !important; }
      .txn-summary { grid-template-columns: repeat(2, 1fr); }
      .desktop-table { display: none; }
      .mobile-txn-list { display: flex; }
    }
  `]
})
export class TransactionsComponent implements OnInit {
  allTransactions: Transaction[] = [];
  activeFilter: string = 'ALL';
  searchTerm: string = '';

  constructor(private paymentService: PaymentService) {}

  ngOnInit() {
    this.paymentService.getUserTransactions(environment.defaultUserId)
      .subscribe(txns => this.allTransactions = txns);
  }

  setFilter(filter: string) { this.activeFilter = filter; }

  get filteredTransactions(): Transaction[] {
    let list = this.allTransactions;
    if (this.activeFilter !== 'ALL') {
      list = list.filter(t => t.status === this.activeFilter ||
        (this.activeFilter === 'EXECUTED' && (t.status === 'APPROVED' || t.status === 'EXECUTED')));
    }
    if (this.searchTerm.trim()) {
      const q = this.searchTerm.toLowerCase();
      list = list.filter(t =>
        t.recipient.toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      );
    }
    return list;
  }

  get totalAmount(): number {
    return this.filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  }
  get approvedCount(): number {
    return this.filteredTransactions.filter(t => t.status === 'EXECUTED' || t.status === 'APPROVED').length;
  }
  get rejectedCount(): number {
    return this.filteredTransactions.filter(t => t.status === 'REJECTED').length;
  }

  formatMethod(m: string): string {
    return (m || '').replace(/_/g, ' ');
  }
}
