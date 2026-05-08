import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { TransactionsComponent } from './components/transactions/transactions.component';
import { DecisionLogsComponent } from './components/decision-logs/decision-logs.component';
import { NewPaymentComponent } from './components/new-payment/new-payment.component';
import { ProfileComponent } from './components/profile/profile.component';
import { DecisionBadgeComponent } from './shared/decision-badge/decision-badge.component';
import { RiskScoreComponent } from './shared/risk-score/risk-score.component';

@NgModule({
  declarations: [
    AppComponent,
    SidebarComponent,
    DashboardComponent,
    TransactionsComponent,
    DecisionLogsComponent,
    NewPaymentComponent,
    ProfileComponent,
    DecisionBadgeComponent,
    RiskScoreComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
