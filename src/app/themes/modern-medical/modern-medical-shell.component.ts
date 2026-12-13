import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PublicWebsitePayload } from '../../core/models/website.models';
import { AuthService } from '../../core/authentication/auth.service';

@Component({
  selector: 'app-modern-medical-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- THEME 1: MODERN MEDICAL (White & Medical Blue) -->
    <div class="mm-top-bar py-1 text-white small">
      <div class="container d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div class="d-flex gap-3 flex-wrap">
          <span *ngIf="site?.config?.contactPhone">&#9742; {{ site?.config?.contactPhone }}</span>
          <span *ngIf="site?.config?.workingHoursText">&#128338; {{ site?.config?.workingHoursText }}</span>
        </div>
        <div class="d-flex gap-3">
          <a routerLink="/contact" class="text-white text-decoration-none">Support</a>
          <a *ngIf="!auth.isAuthenticated()" routerLink="/login" class="text-white fw-semibold text-decoration-none">Portal Login</a>
          <a *ngIf="auth.isAuthenticated()" [routerLink]="dashboardLink" class="text-white fw-semibold text-decoration-none">My Dashboard</a>
        </div>
      </div>
    </div>

    <header class="navbar navbar-expand-lg navbar-light bg-white sticky-top border-bottom shadow-sm">
      <div class="container py-1">
        <a class="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark" routerLink="/">
          <img *ngIf="site?.config?.logoUrl" [src]="site?.config?.logoUrl" alt="Logo" height="38" class="rounded">
          <span class="mm-logo-dot" *ngIf="!site?.config?.logoUrl">+</span>
          <span>{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</span>
        </a>

        <button class="navbar-toggler" type="button" (click)="mobileOpen = !mobileOpen" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" [class.show]="mobileOpen">
          <ul class="navbar-nav mx-auto gap-lg-1 fw-medium small">
            <li class="nav-item"><a class="nav-link" routerLink="/" routerLinkActive="text-brand fw-bold" [routerLinkActiveOptions]="{exact:true}" (click)="mobileOpen=false">Home</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/about" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">About Us</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/doctors" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">Doctors</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/services" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">Services</a></li>
            <li class="nav-item" *ngIf="site?.departments?.length"><a class="nav-link" routerLink="/departments" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">Departments</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/gallery" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">Gallery</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/testimonials" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">Testimonials</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/contact" routerLinkActive="text-brand fw-bold" (click)="mobileOpen=false">Contact</a></li>
          </ul>
          <div class="d-flex gap-2 mt-2 mt-lg-0">
            <a routerLink="/book-appointment" class="btn btn-brand btn-sm px-3 py-2" (click)="mobileOpen=false">Book Appointment</a>
          </div>
        </div>
      </div>
    </header>

    <main class="min-vh-100">
      <ng-content></ng-content>
    </main>

    <footer class="bg-white border-top pt-5 pb-4 mt-5">
      <div class="container">
        <div class="row g-4 pb-4 border-bottom">
          <div class="col-lg-4">
            <h5 class="fw-bold text-brand mb-2">{{ site?.config?.websiteName || site?.tenant?.hospitalName }}</h5>
            <p class="small text-muted">{{ site?.config?.tagline || site?.config?.seoDescription }}</p>
            <div class="d-flex gap-2 small" *ngIf="site?.config">
              <a *ngIf="site.config.facebookUrl" [href]="site.config.facebookUrl" target="_blank" class="btn btn-outline-secondary btn-sm">Facebook</a>
              <a *ngIf="site.config.instagramUrl" [href]="site.config.instagramUrl" target="_blank" class="btn btn-outline-secondary btn-sm">Instagram</a>
              <a *ngIf="site.config.linkedInUrl" [href]="site.config.linkedInUrl" target="_blank" class="btn btn-outline-secondary btn-sm">LinkedIn</a>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <h6 class="fw-bold small text-uppercase text-muted mb-3">Quick Links</h6>
            <ul class="list-unstyled small d-flex flex-column gap-2">
              <li><a routerLink="/about" class="text-decoration-none text-dark">About Us</a></li>
              <li><a routerLink="/doctors" class="text-decoration-none text-dark">Our Doctors</a></li>
              <li><a routerLink="/services" class="text-decoration-none text-dark">Services</a></li>
              <li><a routerLink="/book-appointment" class="text-decoration-none text-dark">Book Slot</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-3">
            <h6 class="fw-bold small text-uppercase text-muted mb-3">Patient &amp; Legal</h6>
            <ul class="list-unstyled small d-flex flex-column gap-2">
              <li><a routerLink="/login" class="text-decoration-none text-dark">Patient / Doctor Login</a></li>
              <li><a routerLink="/register" class="text-decoration-none text-dark">Patient Registration</a></li>
              <li><a routerLink="/privacy-policy" class="text-decoration-none text-dark">Privacy Policy</a></li>
              <li><a routerLink="/terms" class="text-decoration-none text-dark">Terms &amp; Conditions</a></li>
            </ul>
          </div>
          <div class="col-lg-3">
            <h6 class="fw-bold small text-uppercase text-muted mb-3">Contact Details</h6>
            <div class="small text-muted d-flex flex-column gap-2">
              <div *ngIf="site?.config?.address">{{ site?.config?.address }}</div>
              <div *ngIf="site?.config?.contactPhone">Phone: {{ site?.config?.contactPhone }}</div>
              <div *ngIf="site?.config?.contactEmail">Email: {{ site?.config?.contactEmail }}</div>
            </div>
          </div>
        </div>
        <div class="pt-3 d-flex justify-content-between flex-wrap gap-2 small text-muted">
          <span>{{ site?.config?.copyrightText || ('© ' + year + ' ' + (site?.config?.websiteName || 'Medical Clinic') + '. All rights reserved.') }}</span>
          <span>Powered by Multi-Tenant Healthcare SaaS</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .mm-top-bar { background: linear-gradient(90deg, #0284c7, #0369a1); }
    .mm-logo-dot { width: 34px; height: 34px; border-radius: 10px; background: #0284c7; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 800; }
  `]
})
export class ModernMedicalShellComponent {
  @Input() site: PublicWebsitePayload | null = null;
  mobileOpen = false;
  year = new Date().getFullYear();

  constructor(public auth: AuthService) {}

  get dashboardLink(): string {
    return this.auth.isDoctor() ? '/doctor/dashboard' : '/patient/dashboard';
  }
}
