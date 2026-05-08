import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { TransactionsComponent } from './components/transactions/transactions.component';
import { DecisionLogsComponent } from './components/decision-logs/decision-logs.component';
import { NewPaymentComponent } from './components/new-payment/new-payment.component';
import { ProfileComponent } from './components/profile/profile.component';

const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'Dashboard – PayMind' },
  { path: 'transactions', component: TransactionsComponent, title: 'Transactions – PayMind' },
  { path: 'decisions', component: DecisionLogsComponent, title: 'Decision Logs – PayMind' },
  { path: 'new-payment', component: NewPaymentComponent, title: 'New Payment – PayMind' },
  { path: 'profile', component: ProfileComponent, title: 'Profile – PayMind' },
  { path: '**', redirectTo: '/dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
