import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">{{ site?.config?.aboutTitle || 'About Us' }}</h1>
        <p class="mb-0 opacity-75">{{ site?.config?.experienceYearsText || site?.config?.tagline }}</p>
      </div>
    </div>
    

    <div class="container section-pad" *ngIf="site">
      <div class="row g-4 mb-5">
        <div class="col-lg-8">
          <h3 class="fw-bold mb-3">{{ site.config.websiteName }}</h3>
          <p class="text-muted lh-lg">{{ site.config.aboutContent || 'Trusted patient-centered medical care.' }}</p>
        </div>
        <div class="col-lg-4">
          <div class="card-themed p-4">
            <h6 class="fw-bold text-brand mb-2">Our Mission</h6>
            <p class="small text-muted mb-3">{{ site.config.mission || 'Delivering compassionate, accessible healthcare.' }}</p>
            <h6 class="fw-bold text-brand mb-2">Our Vision</h6>
            <p class="small text-muted mb-0">{{ site.config.vision || 'Clinical excellence with patient comfort.' }}</p>
          </div>
        </div>
      </div>

      <div *ngIf="facilities.length" class="mb-5">
        <h4 class="fw-bold mb-3">Our Facilities</h4>
        <div class="row g-3">
          <div *ngFor="let f of facilities" class="col-md-4">
            <div class="card-themed p-3 small fw-semibold">&#10003; {{ f }}</div>
          </div>
        </div>
      </div>

      <div *ngIf="site.clinics.length">
        <h4 class="fw-bold mb-3">Our Clinic Locations</h4>
        <div class="row g-4">
          <div *ngFor="let c of site.clinics" class="col-md-6">
            <div class="card-themed p-4 h-100">
              <h5 class="fw-bold text-brand mb-1">{{ c.clinicName }}</h5>
              <p class="small text-muted mb-2">{{ c.address }} {{ c.city }} {{ c.postalCode }}</p>
              <div class="small"><strong>Phone:</strong> {{ c.contactNumber || '—' }} · <strong>Email:</strong> {{ c.email || '—' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AboutComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  facilities: string[] = [];

  constructor(private tenant: TenantService, private seo: SeoService) {}

  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) {
        this.seo.setPageMeta(`About Us | ${s.config.websiteName}`, s.config.aboutContent);
        this.facilities = (s.config.facilitiesText || '').split(',').map((x) => x.trim()).filter(Boolean);
      }
    });
  }
}
