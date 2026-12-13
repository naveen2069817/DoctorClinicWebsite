import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from './core/tenant/tenant.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div *ngIf="tenant.loading$ | async" class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div class="text-center">
        <div class="spinner-border text-primary mb-3"></div>
        <div class="small text-muted">Loading clinic website...</div>
      </div>
    </div>
    <router-outlet *ngIf="!(tenant.loading$ | async)"></router-outlet>
  `
})
export class AppComponent {
  constructor(public tenant: TenantService) {}
}
