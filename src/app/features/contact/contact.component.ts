import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TenantService } from '../../core/tenant/tenant.service';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Contact Us</h1>
        <p class="mb-0 opacity-75">Reach our front desk for appointments, queries, or patient assistance.</p>
      </div>
    </div>

    <div class="container section-pad" *ngIf="site">
      <div class="row g-4">
        <div class="col-lg-5">
          <div class="card-themed p-4 h-100">
            <h4 class="fw-bold mb-3">Clinic Contact Details</h4>
            <div class="mb-3 small"><strong class="d-block text-muted">Address</strong>{{ site.config.address || 'Main Medical Campus' }}</div>
            <div class="mb-3 small"><strong class="d-block text-muted">Phone</strong>{{ site.config.contactPhone || '—' }}</div>
            <div class="mb-3 small"><strong class="d-block text-muted">Email</strong>{{ site.config.contactEmail || '—' }}</div>
            <div class="mb-4 small"><strong class="d-block text-muted">Working Hours</strong>{{ site.config.workingHoursText || 'Mon - Sat: 09:00 AM - 06:00 PM' }}</div>

            <a *ngIf="site.config.whatsAppNumber" [href]="'https://wa.me/' + cleanPhone(site.config.whatsAppNumber)" target="_blank" class="btn btn-success btn-sm w-100 mb-3">
              Chat on WhatsApp
            </a>

            <iframe *ngIf="safeMapUrl" [src]="safeMapUrl" class="w-100 rounded border" height="220" loading="lazy"></iframe>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="card-themed p-4 p-md-5">
            <h4 class="fw-bold mb-1">Send Us a Message</h4>
            <p class="small text-muted mb-4">Our clinic reception team will respond promptly.</p>

            <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
            <div *ngIf="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Full Name *</label>
                  <input class="form-control" formControlName="fullName">
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Phone Number *</label>
                  <input class="form-control" formControlName="phone">
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Email</label>
                  <input type="email" class="form-control" formControlName="email">
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Subject</label>
                  <input class="form-control" formControlName="subject" placeholder="General Inquiry">
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Message *</label>
                  <textarea rows="4" class="form-control" formControlName="message"></textarea>
                </div>
              </div>
              <button type="submit" class="btn btn-brand px-4 py-2 mt-4" [disabled]="submitting || form.invalid">
                {{ submitting ? 'Sending...' : 'Send Message' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ContactComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  safeMapUrl: SafeResourceUrl | null = null;
  form: FormGroup;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private tenant: TenantService,
    private api: ApiService,
    private seo: SeoService,
    private sanitizer: DomSanitizer
  ) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', Validators.email],
      subject: [''],
      message: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) {
        this.seo.setPageMeta(`Contact Us | ${s.config.websiteName}`);
        if (s.config.googleMapsEmbedUrl && s.config.googleMapsEmbedUrl.startsWith('https://')) {
          this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(s.config.googleMapsEmbedUrl);
        }
      }
    });
  }

  cleanPhone(p: string): string {
    return (p || '').replace(/[^0-9]/g, '');
  }

  submit(): void {
    if (this.form.invalid) return;
    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.api.submitContactForm(this.form.value).subscribe({
      next: (res) => {
        this.submitting = false;
        this.successMessage = res.message;
        this.form.reset();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err?.error?.message || 'Unable to submit inquiry.';
      }
    });
  }
}
