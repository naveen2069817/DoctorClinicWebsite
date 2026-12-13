import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Patient Testimonials</h1>
        <p class="mb-0 opacity-75">Verified feedback from patients and families we have served.</p>
      </div>
    </div>
    <div class="container section-pad" *ngIf="site">
      <div class="row g-4">
        <div *ngFor="let t of site.testimonials" class="col-md-6 col-lg-4">
          <div class="card-themed p-4 h-100">
            <div class="text-warning fs-5 mb-2">{{ '★★★★★'.slice(0, t.rating || 5) }}</div>
            <p class="text-muted small lh-lg mb-3">"{{ t.quote }}"</p>
            <div class="fw-bold">{{ t.patientName }}</div>
            <div class="small text-muted">{{ t.designation || 'Verified Patient' }}</div>
          </div>
        </div>
        <div *ngIf="!site.testimonials.length" class="col-12 text-center text-muted py-5">No testimonials published yet.</div>
      </div>
    </div>
  `
})
export class TestimonialsComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  constructor(private tenant: TenantService, private seo: SeoService) {}
  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) this.seo.setPageMeta(`Patient Testimonials | ${s.config.websiteName}`);
    });
  }
}
