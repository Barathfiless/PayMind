import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-layout">
      <app-sidebar class="desktop-only"></app-sidebar>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <!-- Mobile Bottom Nav -->
      <nav class="mobile-bottom-nav">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <i class="fas fa-chart-pie"></i>
          <span>Home</span>
        </a>
        <a routerLink="/new-payment" routerLinkActive="active" class="nav-item">
          <i class="fas fa-bolt"></i>
          <span>Pay</span>
        </a>
        <a routerLink="/transactions" routerLinkActive="active" class="nav-item">
          <i class="fas fa-credit-card"></i>
          <span>Activity</span>
        </a>
        <a routerLink="/profile" routerLinkActive="active" class="nav-item">
          <i class="fas fa-user"></i>
          <span>Profile</span>
        </a>
      </nav>
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    .mobile-bottom-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 64px;
      background: #ffffff;
      border-top: 1px solid #f1f1f2;
      z-index: 1000;
      justify-content: space-around;
      align-items: center;
      padding-bottom: env(safe-area-inset-bottom);
    }

    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      color: #93959f;
      text-decoration: none;
      font-size: 0.7rem;
      font-weight: 700;
      transition: all 0.2s;
    }

    .nav-item i { font-size: 1.25rem; }
    .nav-item.active { color: var(--brand-blue); }

    @media (max-width: 768px) {
      .desktop-only { display: none !important; }
      .mobile-bottom-nav { display: flex; }
    }
  `]
})
export class AppComponent {
  title = 'PayMind';
}
