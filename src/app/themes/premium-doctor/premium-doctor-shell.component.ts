import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PublicWebsitePayload } from '../../core/models/website.models';
import { AuthService } from '../../core/authentication/auth.service';

@Component({
  selector: 'app-premium-doctor-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- THEME 2: PREMIUM DOCTOR (Deep Navy, Crisp White & Gold Accents) -->
    <header class="pd-navbar sticky-top">
      <div class="container py-3 d-flex justify-content-between align-items-center">
        <a routerLink="/" class="text-decoration-none d-flex align-items-center gap-3">
          <img *ngIf="site?.config?.logoUrl" [src]="site?.config?.logoUrl" alt="Logo" height="40" class="rounded">
          <div>
            <div class="pd-brand">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</div>
            <div class="pd-tagline">{{ site?.config?.tagline || 'Boutique Clinical Practice' }}</div>
          </div>
        </a>

        <button class="btn btn-sm btn-outline-light d-lg-none" (click)="mobileOpen = !mobileOpen">Menu</button>

        <nav class="d-none d-lg-flex align-items-center gap-4">
          <a routerLink="/" routerLinkActive="pd-active" [routerLinkActiveOptions]="{exact:true}" class="pd-link">Home</a>
          <a routerLink="/about" routerLinkActive="pd-active" class="pd-link">About</a>
          <a routerLink="/doctors" routerLinkActive="pd-active" class="pd-link">Specialists</a>
          <a routerLink="/services" routerLinkActive="pd-active" class="pd-link">Treatments</a>
          <a routerLink="/gallery" routerLinkActive="pd-active" class="pd-link">Gallery</a>
          <a routerLink="/testimonials" routerLinkActive="pd-active" class="pd-link">Stories</a>
          <a routerLink="/contact" routerLinkActive="pd-active" class="pd-link">Contact</a>
          <a *ngIf="!auth.isAuthenticated()" routerLink="/login" class="pd-link">Sign In</a>
          <a *ngIf="auth.isAuthenticated()" [routerLink]="dashboardLink" class="pd-link">Portal</a>
          <a routerLink="/book-appointment" class="btn pd-gold-btn btn-sm px-4 py-2">Reserve Consultation</a>
        </nav>
      </div>

      <div *ngIf="mobileOpen" class="d-lg-none border-top border-secondary px-4 py-3 d-flex flex-column gap-2">
        <a routerLink="/" class="pd-link" (click)="mobileOpen=false">Home</a>
        <a routerLink="/about" class="pd-link" (click)="mobileOpen=false">About</a>
        <a routerLink="/doctors" class="pd-link" (click)="mobileOpen=false">Specialists</a>
        <a routerLink="/services" class="pd-link" (click)="mobileOpen=false">Treatments</a>
        <a routerLink="/testimonials" class="pd-link" (click)="mobileOpen=false">Stories</a>
        <a routerLink="/contact" class="pd-link" (click)="mobileOpen=false">Contact</a>
        <a routerLink="/login" class="pd-link" (click)="mobileOpen=false">Sign In</a>
        <a routerLink="/book-appointment" class="btn pd-gold-btn btn-sm mt-2" (click)="mobileOpen=false">Reserve Consultation</a>
      </div>
    </header>

    <main class="min-vh-100">
      <ng-content></ng-content>
    </main>

    <footer class="pd-footer pt-5 pb-4 mt-5">
      <div class="container">
        <div class="row g-4 pb-4 border-bottom border-secondary">
          <div class="col-lg-5">
            <h4 class="pd-brand mb-2">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</h4>
            <p class="small text-white-50 mb-3">{{ site?.config?.aboutContent || site?.config?.seoDescription }}</p>
            <div class="small pd-gold-text">{{ site?.config?.workingHoursText }}</div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="small text-uppercase pd-gold-text mb-3 fw-semibold">Practice</div>
            <ul class="list-unstyled small d-flex flex-column gap-2">
              <li><a routerLink="/doctors" class="text-white-50 text-decoration-none">Our Specialists</a></li>
              <li><a routerLink="/services" class="text-white-50 text-decoration-none">Treatments &amp; Services</a></li>
              <li><a routerLink="/book-appointment" class="text-white-50 text-decoration-none">Book Appointment</a></li>
              <li><a routerLink="/privacy-policy" class="text-white-50 text-decoration-none">Privacy Policy</a></li>
              <li><a routerLink="/terms" class="text-white-50 text-decoration-none">Terms &amp; Conditions</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-4">
            <div class="small text-uppercase pd-gold-text mb-3 fw-semibold">Concierge Desk</div>
            <div class="small text-white-50 d-flex flex-column gap-2">
              <div>{{ site?.config?.address }}</div>
              <div>Direct: {{ site?.config?.contactPhone }}</div>
              <div>Email: {{ site?.config?.contactEmail }}</div>
            </div>
          </div>
        </div>
        <div class="pt-3 small text-white-50 d-flex justify-content-between flex-wrap gap-2">
          <span>{{ site?.config?.copyrightText || ('© ' + year + ' ' + (site?.config?.websiteName || 'Medical Practice')) }}</span>
          <span>Excellence in Private Medical Care</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .pd-navbar { background: #0b162c; border-bottom: 2px solid #d4af37; }
    .pd-brand { font-family: 'Playfair Display', Georgia, serif; color: #fff; font-size: 1.25rem; font-weight: 700; letter-spacing: 0.4px; }
    .pd-tagline { color: #d4af37; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 1.6px; }
    .pd-link { color: #cbd5e1; text-decoration: none; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 1px; font-weight: 500; }
    .pd-link:hover, .pd-active { color: #d4af37; }
    .pd-gold-btn { background: #d4af37; color: #0b162c; font-weight: 700; border: none; border-radius: 4px; letter-spacing: 0.5px; }
    .pd-gold-btn:hover { background: #e5c158; color: #0b162c; }
    .pd-gold-text { color: #d4af37; }
    .pd-footer { background: #0b162c; color: #fff; border-top: 2px solid #d4af37; }
  `]
})
export class PremiumDoctorShellComponent {
  @Input() site: PublicWebsitePayload | null = null;
  mobileOpen = false;
  year = new Date().getFullYear();

  constructor(public auth: AuthService) {}
  get dashboardLink(): string {
    return this.auth.isDoctor() ? '/doctor/dashboard' : '/patient/dashboard';
  }
}
