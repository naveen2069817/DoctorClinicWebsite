import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PublicWebsitePayload } from '../../core/models/website.models';
import { AuthService } from '../../core/authentication/auth.service';

@Component({
  selector: 'app-corporate-hospital-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- THEME 4: CORPORATE HOSPITAL (Enterprise Dark Blue & Institutional Layout) -->
    <div class="ch-utility text-white py-2 small">
      <div class="container d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div class="d-flex gap-4 flex-wrap">
          <span><strong>24/7 Helpline:</strong> {{ site?.config?.contactPhone || 'Contact Desk' }}</span>
          <span class="d-none d-md-inline"><strong>Hours:</strong> {{ site?.config?.workingHoursText || 'Mon-Sat 09:00-18:00' }}</span>
        </div>
        <div class="d-flex gap-3">
          <a routerLink="/departments" class="text-white-50 text-decoration-none">Departments</a>
          <a routerLink="/login" class="text-white text-decoration-none fw-semibold" *ngIf="!auth.isAuthenticated()">Patient &amp; Doctor Portal</a>
          <a [routerLink]="dashboardLink" class="text-warning text-decoration-none fw-semibold" *ngIf="auth.isAuthenticated()">Go to Portal &rarr;</a>
        </div>
      </div>
    </div>

    <header class="bg-white border-bottom sticky-top shadow-sm">
      <div class="container py-3 d-flex justify-content-between align-items-center">
        <a routerLink="/" class="text-decoration-none d-flex align-items-center gap-3">
          <img *ngIf="site?.config?.logoUrl" [src]="site?.config?.logoUrl" alt="Logo" height="42">
          <div *ngIf="!site?.config?.logoUrl" class="ch-emblem">H+</div>
          <div>
            <div class="fw-bold fs-5 text-dark lh-1">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</div>
            <div class="small text-muted mt-1">{{ site?.config?.experienceYearsText || 'Multi-Specialty Healthcare Institution' }}</div>
          </div>
        </a>

        <button class="btn btn-sm btn-outline-dark d-lg-none" (click)="mobileOpen = !mobileOpen">Menu</button>

        <div class="d-none d-lg-flex align-items-center gap-3">
          <a routerLink="/book-appointment" class="btn btn-brand px-4 py-2">Schedule Appointment</a>
        </div>
      </div>

      <div class="ch-nav-strip d-none d-lg-block">
        <div class="container d-flex gap-4 py-2 small fw-semibold">
          <a routerLink="/" routerLinkActive="ch-active" [routerLinkActiveOptions]="{exact:true}" class="ch-nav-link">Home</a>
          <a routerLink="/about" routerLinkActive="ch-active" class="ch-nav-link">About Hospital</a>
          <a routerLink="/departments" routerLinkActive="ch-active" class="ch-nav-link">Departments</a>
          <a routerLink="/doctors" routerLinkActive="ch-active" class="ch-nav-link">Medical Team</a>
          <a routerLink="/services" routerLinkActive="ch-active" class="ch-nav-link">Clinical Services</a>
          <a routerLink="/gallery" routerLinkActive="ch-active" class="ch-nav-link">Facilities &amp; Gallery</a>
          <a routerLink="/testimonials" routerLinkActive="ch-active" class="ch-nav-link">Patient Reviews</a>
          <a routerLink="/contact" routerLinkActive="ch-active" class="ch-nav-link">Locations &amp; Contact</a>
        </div>
      </div>

      <div *ngIf="mobileOpen" class="d-lg-none border-top p-3 bg-light d-flex flex-column gap-2 small fw-semibold">
        <a routerLink="/" class="text-dark text-decoration-none" (click)="mobileOpen=false">Home</a>
        <a routerLink="/about" class="text-dark text-decoration-none" (click)="mobileOpen=false">About Hospital</a>
        <a routerLink="/departments" class="text-dark text-decoration-none" (click)="mobileOpen=false">Departments</a>
        <a routerLink="/doctors" class="text-dark text-decoration-none" (click)="mobileOpen=false">Medical Team</a>
        <a routerLink="/services" class="text-dark text-decoration-none" (click)="mobileOpen=false">Services</a>
        <a routerLink="/contact" class="text-dark text-decoration-none" (click)="mobileOpen=false">Contact</a>
        <a routerLink="/book-appointment" class="btn btn-brand btn-sm mt-2" (click)="mobileOpen=false">Schedule Appointment</a>
      </div>
    </header>

    <main class="min-vh-100">
      <ng-content></ng-content>
    </main>

    <footer class="ch-footer text-white pt-5 pb-4 mt-5">
      <div class="container">
        <div class="row g-4 pb-4 border-bottom border-secondary">
          <div class="col-lg-4">
            <h5 class="fw-bold mb-2">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</h5>
            <p class="small text-white-50">{{ site?.config?.mission || site?.config?.seoDescription }}</p>
          </div>
          <div class="col-6 col-lg-2 small">
            <div class="fw-bold text-uppercase mb-3">Departments</div>
            <div class="d-flex flex-column gap-2">
              <a *ngFor="let dep of (site?.departments || []).slice(0,5)" routerLink="/departments" class="text-white-50 text-decoration-none">{{ dep.name }}</a>
              <a *ngIf="!site?.departments?.length" routerLink="/services" class="text-white-50 text-decoration-none">All Services</a>
            </div>
          </div>
          <div class="col-6 col-lg-3 small">
            <div class="fw-bold text-uppercase mb-3">Patient Resources</div>
            <div class="d-flex flex-column gap-2">
              <a routerLink="/book-appointment" class="text-white-50 text-decoration-none">Online Appointment</a>
              <a routerLink="/login" class="text-white-50 text-decoration-none">Patient &amp; Doctor Login</a>
              <a routerLink="/privacy-policy" class="text-white-50 text-decoration-none">Privacy Policy</a>
              <a routerLink="/terms" class="text-white-50 text-decoration-none">Terms &amp; Conditions</a>
            </div>
          </div>
          <div class="col-lg-3 small">
            <div class="fw-bold text-uppercase mb-3">Hospital Desk</div>
            <div class="text-white-50 d-flex flex-column gap-2">
              <div>{{ site?.config?.address }}</div>
              <div>Tel: {{ site?.config?.contactPhone }}</div>
              <div>Email: {{ site?.config?.contactEmail }}</div>
            </div>
          </div>
        </div>
        <div class="pt-3 small text-white-50 d-flex justify-content-between flex-wrap gap-2">
          <span>{{ site?.config?.copyrightText || ('© ' + year + ' ' + (site?.config?.websiteName || 'Corporate Hospital Group')) }}</span>
          <span>Accredited Multi-Specialty Healthcare</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .ch-utility { background: #091a31; }
    .ch-emblem { width: 42px; height: 42px; border-radius: 8px; background: #0f294a; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; }
    .ch-nav-strip { background: #0f294a; }
    .ch-nav-link { color: #cbd5e1; text-decoration: none; padding: 4px 0; border-bottom: 2px solid transparent; }
    .ch-nav-link:hover, .ch-active { color: #fff; border-bottom-color: #38bdf8; }
    .ch-footer { background: #091a31; }
  `]
})
export class CorporateHospitalShellComponent {
  @Input() site: PublicWebsitePayload | null = null;
  mobileOpen = false;
  year = new Date().getFullYear();

  constructor(public auth: AuthService) {}
  get dashboardLink(): string {
    return this.auth.isDoctor() ? '/doctor/dashboard' : '/patient/dashboard';
  }
}
