import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-brand text-white py-5"><div class="container"><h1 class="fw-bold mb-0">Privacy Policy</h1></div></div>
    <div class="container section-pad">
      <div class="card-themed p-4 p-md-5">
        <div *ngIf="customHtml" [innerHTML]="customHtml"></div>
        <div *ngIf="!customHtml" class="small text-muted lh-lg">
          <h5 class="fw-bold text-dark">Patient Data Confidentiality</h5>
          <p>{{ name }} protects your personal health and appointment records using strict tenant database isolation, encrypted credentials, and role-based access control. Your consultation data is accessible only to authorized healthcare personnel and yourself.</p>
          <h5 class="fw-bold text-dark mt-4">Data Usage</h5>
          <p>Contact details submitted for appointment booking or inquiries are used solely for scheduling, reminders, and clinical follow-up.</p>
        </div>
      </div>
    </div>
  `
})
export class PrivacyPolicyComponent implements OnInit {
  name = 'This Clinic';
  customHtml = '';
  constructor(private tenant: TenantService, private seo: SeoService) {}
  ngOnInit(): void {
    const s = this.tenant.getWebsiteSnapshot();
    if (s) {
      this.name = s.config.websiteName;
      this.customHtml = s.config.privacyPolicyHtml || '';
      this.seo.setPageMeta(`Privacy Policy | ${this.name}`);
    }
  }
}

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-brand text-white py-5"><div class="container"><h1 class="fw-bold mb-0">Terms &amp; Conditions</h1></div></div>
    <div class="container section-pad">
      <div class="card-themed p-4 p-md-5">
        <div *ngIf="customHtml" [innerHTML]="customHtml"></div>
        <div *ngIf="!customHtml" class="small text-muted lh-lg">
          <h5 class="fw-bold text-dark">Appointment Scheduling</h5>
          <p>Appointments booked through {{ name }} are subject to doctor availability and clinic working hours. Please notify the clinic in advance if you need to reschedule or cancel.</p>
          <h5 class="fw-bold text-dark mt-4">Medical Disclaimer</h5>
          <p>Online portal information does not replace emergency medical attention. For medical emergencies, please contact local emergency services immediately.</p>
        </div>
      </div>
    </div>
  `
})
export class TermsComponent implements OnInit {
  name = 'This Clinic';
  customHtml = '';
  constructor(private tenant: TenantService, private seo: SeoService) {}
  ngOnInit(): void {
    const s = this.tenant.getWebsiteSnapshot();
    if (s) {
      this.name = s.config.websiteName;
      this.customHtml = s.config.termsHtml || '';
      this.seo.setPageMeta(`Terms & Conditions | ${this.name}`);
    }
  }
}

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container section-pad text-center">
      <div class="display-1 fw-bold text-brand">404</div>
      <h3 class="fw-bold mb-2">Page Not Found</h3>
      <p class="text-muted small mb-4">The page you requested does not exist on this clinic website.</p>
      <a routerLink="/" class="btn btn-brand px-4">Return to Homepage</a>
    </div>
  `
})
export class NotFoundComponent {}

@Component({
  selector: 'app-website-unavailable',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
      <div class="card border-0 shadow-sm p-5 text-center" style="max-width: 520px; border-radius: 16px;">
        <div class="fs-1 mb-2">&#127973;</div>
        <h3 class="fw-bold mb-2">Website Currently Unavailable</h3>
        <p class="text-muted small mb-4">{{ (tenant.unavailableReason$ | async) || 'This clinic domain is not registered or is currently inactive.' }}</p>
        <button class="btn btn-primary btn-sm px-4" (click)="retry()">Retry Connection</button>
      </div>
    </div>
  `
})
export class WebsiteUnavailableComponent {
  constructor(public tenant: TenantService) {}
  retry(): void {
    window.location.href = '/';
  }
}
