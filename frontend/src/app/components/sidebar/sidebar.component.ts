import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  template: `
    <aside class="sidebar">
      <!-- Brand -->
      <div class="brand">
        <div class="brand-name">PayMind<span>AI</span></div>
      </div>

      <!-- Navigation -->
      <nav class="nav">
        <a class="nav-item" routerLink="/dashboard" routerLinkActive="active">
          <span class="nav-icon"><i class="fas fa-chart-pie"></i></span>
          <span>Dashboard</span>
        </a>
        <a class="nav-item" routerLink="/new-payment" routerLinkActive="active">
          <span class="nav-icon"><i class="fas fa-bolt"></i></span>
          <span>New Payment</span>
        </a>
        <a class="nav-item" routerLink="/transactions" routerLinkActive="active">
          <span class="nav-icon"><i class="fas fa-credit-card"></i></span>
          <span>Transactions</span>
        </a>
        <a class="nav-item" routerLink="/decisions" routerLinkActive="active">
          <span class="nav-icon"><i class="fas fa-list-check"></i></span>
          <span>Decision Logs</span>
        </a>
        <a class="nav-item" routerLink="/profile" routerLinkActive="active">
          <span class="nav-icon"><i class="fas fa-user-gear"></i></span>
          <span>Profile & Budget</span>
        </a>
      </nav>

      <!-- Decision Key -->
      <div class="nav-section">
        <span class="section-label">Decision Types</span>
        <div class="section-card">
          <div class="section-item">
            <span class="dot approve"></span> Approve
          </div>
          <div class="section-item">
            <span class="dot delay"></span> Delay
          </div>
          <div class="section-item">
            <span class="dot split"></span> Split
          </div>
          <div class="section-item">
            <span class="dot reroute"></span> Reroute
          </div>
          <div class="section-item">
            <span class="dot reject"></span> Reject
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <span class="footer-label">System Version</span>
        <div class="footer-val">v1.0 · XGBoost + IF</div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      height: 100vh;
      background: #ffffff;
      border-right: 1px solid #f1f1f2;
      display: flex;
      flex-direction: column;
      position: fixed;
      left: 0;
      top: 0;
    }

    .brand {
      padding: 40px 24px 32px;
    }
    .brand-name {
      font-size: 2.25rem;
      font-weight: 900;
      color: var(--swiggy-orange);
      letter-spacing: -1.5px;
      line-height: 1;
      display: flex;
      align-items: flex-end;
    }
    .brand-name span {
      font-size: 0.8rem;
      color: #93959f;
      font-weight: 700;
      letter-spacing: 1px;
      margin-left: 4px;
      margin-bottom: 4px;
    }

    .nav {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 24px;
      color: #3d4152;
      font-size: 1.05rem;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.2s;
    }
    .nav-item:hover {
      color: var(--swiggy-orange);
    }
    .nav-item.active {
      color: var(--swiggy-orange);
    }
    .nav-icon {
      font-size: 1.2rem;
      width: 24px;
      display: flex;
      justify-content: center;
    }

    .nav-section {
      margin-top: 40px;
      padding: 0 24px;
    }
    .section-label {
      font-size: 0.75rem;
      font-weight: 800;
      color: #93959f;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 16px;
      display: block;
    }
    .section-card {
      background: #f9f9f9;
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .section-item {
      font-size: 0.9rem;
      color: #686b78;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .dot {
      width: 8px; height: 8px;
      border-radius: 50%;
    }
    .dot.approve { background: #60b246; }
    .dot.delay   { background: #f59e0b; }
    .dot.split   { background: #3b82f6; }
    .dot.reroute { background: #8b5cf6; }
    .dot.reject  { background: #ef4444; }

    .footer {
      margin-top: auto;
      padding: 32px 24px;
      border-top: 1px solid #f1f1f2;
    }
    .footer-label {
      font-size: 0.7rem;
      font-weight: 800;
      color: #93959f;
      text-transform: uppercase;
      letter-spacing: 1px;
      display: block;
      margin-bottom: 4px;
    }
    .footer-val {
      font-size: 0.8rem;
      color: #686b78;
      font-weight: 700;
    }
  `]
})
export class SidebarComponent {}
