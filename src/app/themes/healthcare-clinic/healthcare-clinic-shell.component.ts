import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PublicWebsitePayload } from '../../core/models/website.models';
import { AuthService } from '../../core/authentication/auth.service';

@Component({
  selector: 'app-healthcare-clinic-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- THEME 3: HEALTHCARE CLINIC (Friendly Emerald Green & Soft Family Care) -->
    <div class="pt-3 px-2 px-md-4 sticky-top hc-nav-wrap">
      <nav class="container hc-pill-nav px-4 py-2 d-flex justify-content-between align-items-center shadow-sm">
        <a routerLink="/" class="text-decoration-none d-flex align-items-center gap-2">
          <img *ngIf="site?.config?.logoUrl" [src]="site?.config?.logoUrl" alt="Logo" height="36" class="rounded-circle">
          <span *ngIf="!site?.config?.logoUrl" class="hc-badge-icon">&#9829;</span>
          <span class="fw-bold text-success fs-5">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</span>
        </a>

        <button class="btn btn-sm btn-outline-success d-lg-none rounded-pill" (click)="mobileOpen = !mobileOpen">Menu</button>

        <div class="d-none d-lg-flex align-items-center gap-3 small fw-semibold">
          <a routerLink="/" routerLinkActive="hc-active" [routerLinkActiveOptions]="{exact:true}" class="hc-link">Home</a>
          <a routerLink="/about" routerLinkActive="hc-active" class="hc-link">About</a>
          <a routerLink="/doctors" routerLinkActive="hc-active" class="hc-link">Doctors</a>
          <a routerLink="/services" routerLinkActive="hc-active" class="hc-link">Services</a>
          <a routerLink="/testimonials" routerLinkActive="hc-active" class="hc-link">Reviews</a>
          <a routerLink="/contact" routerLinkActive="hc-active" class="hc-link">Contact</a>
          <a *ngIf="!auth.isAuthenticated()" routerLink="/login" class="btn btn-outline-success btn-sm rounded-pill px-3">Login</a>
          <a *ngIf="auth.isAuthenticated()" [routerLink]="dashboardLink" class="btn btn-outline-success btn-sm rounded-pill px-3">Dashboard</a>
          <a routerLink="/book-appointment" class="btn btn-success btn-sm rounded-pill px-4">Book Visit</a>
        </div>
      </nav>

      <div *ngIf="mobileOpen" class="container bg-white rounded-4 shadow mt-2 p-3 d-lg-none d-flex flex-column gap-2 small">
        <a routerLink="/" class="hc-link" (click)="mobileOpen=false">Home</a>
        <a routerLink="/about" class="hc-link" (click)="mobileOpen=false">About Us</a>
        <a routerLink="/doctors" class="hc-link" (click)="mobileOpen=false">Doctors</a>
        <a routerLink="/services" class="hc-link" (click)="mobileOpen=false">Services</a>
        <a routerLink="/gallery" class="hc-link" (click)="mobileOpen=false">Gallery</a>
        <a routerLink="/testimonials" class="hc-link" (click)="mobileOpen=false">Reviews</a>
        <a routerLink="/contact" class="hc-link" (click)="mobileOpen=false">Contact</a>
        <a routerLink="/login" class="btn btn-outline-success btn-sm rounded-pill" (click)="mobileOpen=false">Portal Login</a>
        <a routerLink="/book-appointment" class="btn btn-success btn-sm rounded-pill" (click)="mobileOpen=false">Book Visit</a>
      </div>
    </div>

    <main class="min-vh-100">
      <ng-content></ng-content>
    </main>

    <div class="container my-5">
      <footer class="hc-footer p-4 p-md-5 text-white">
        <div class="row g-4 align-items-center pb-4 border-bottom border-white border-opacity-25">
          <div class="col-lg-5">
            <h4 class="fw-bold mb-2">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</h4>
            <p class="small opacity-75 mb-0">{{ site?.config?.tagline || 'Caring for your family at every stage of life.' }}</p>
          </div>
          <div class="col-6 col-lg-3 small">
            <div class="fw-bold mb-2">Explore</div>
            <div class="d-flex flex-column gap-1">
              <a routerLink="/doctors" class="text-white text-decoration-none opacity-75">Find a Doctor</a>
              <a routerLink="/services" class="text-white text-decoration-none opacity-75">Clinic Services</a>
              <a routerLink="/book-appointment" class="text-white text-decoration-none opacity-75">Book Online</a>
              <a routerLink="/privacy-policy" class="text-white text-decoration-none opacity-75">Privacy Policy</a>
              <a routerLink="/terms" class="text-white text-decoration-none opacity-75">Terms</a>
            </div>
          </div>
          <div class="col-6 col-lg-4 small">
            <div class="fw-bold mb-2">Reach Us</div>
            <div class="opacity-75">{{ site?.config?.address }}</div>
            <div class="opacity-75 mt-1">&#9742; {{ site?.config?.contactPhone }}</div>
            <div class="opacity-75">&#9993; {{ site?.config?.contactEmail }}</div>
          </div>
        </div>
        <div class="pt-3 small opacity-75 d-flex justify-content-between flex-wrap gap-2">
          <span>{{ site?.config?.copyrightText || ('© ' + year + ' ' + (site?.config?.websiteName || 'Family Healthcare Clinic')) }}</span>
          <span>Warm, Accessible Family Care</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .hc-nav-wrap { background: transparent; }
    .hc-pill-nav { background: rgba(255,255,255,0.96); backdrop-filter: blur(10px); border-radius: 999px; border: 1px solid #a7f3d0; }
    .hc-badge-icon { width: 34px; height: 34px; border-radius: 50%; background: #d1fae5; color: #059669; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; }
    .hc-link { color: #065f46; text-decoration: none; padding: 6px 10px; border-radius: 999px; }
    .hc-link:hover, .hc-active { background: #d1fae5; color: #047857; }
    .hc-footer { background: linear-gradient(135deg, #059669 0%, #047857 100%); border-radius: 28px; }
  `]
})
export class HealthcareClinicShellComponent {
  @Input() site: PublicWebsitePayload | null = null;
  mobileOpen = false;
  year = new Date().getFullYear();

  constructor(public auth: AuthService) {}
  get dashboardLink(): string {
    return this.auth.isDoctor() ? '/doctor/dashboard' : '/patient/dashboard';
  }
}
