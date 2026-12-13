import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Our Clinical Services</h1>
        <p class="mb-0 opacity-75">Comprehensive healthcare services tailored for every patient.</p>
      </div>
    </div>
    <div class="container section-pad" *ngIf="site">
      <div class="row g-4">
        <div *ngFor="let s of site.services" class="col-md-6 col-lg-4">
          <div class="card-themed p-4 h-100 d-flex flex-column">
            <img *ngIf="s.imageUrl" [src]="s.imageUrl" class="img-fluid rounded mb-3" style="height:160px;object-fit:cover;" [alt]="s.title">
            <h5 class="fw-bold text-brand mb-2">{{ s.title }}</h5>
            <p class="small text-muted flex-grow-1">{{ s.description }}</p>
            <a routerLink="/book-appointment" class="btn btn-outline-brand btn-sm mt-2">Book Consultation</a>
          </div>
        </div>
        <div *ngIf="!site.services.length" class="col-12 text-center text-muted py-5">No services published yet.</div>
      </div>
    </div>
  `
})
export class ServicesComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  constructor(private tenant: TenantService, private seo: SeoService) {}
  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) this.seo.setPageMeta(`Services | ${s.config.websiteName}`);
    });
  }
}
