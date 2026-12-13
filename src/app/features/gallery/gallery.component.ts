import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Facility &amp; Clinic Gallery</h1>
        <p class="mb-0 opacity-75">Take a look inside our hospital spaces and clinical equipment.</p>
      </div>
    </div>
    <div class="container section-pad" *ngIf="site">
      <div class="d-flex flex-wrap gap-2 mb-4" *ngIf="categories.length > 1">
        <button class="btn btn-sm" [ngClass]="selectedCat==='' ? 'btn-brand' : 'btn-outline-secondary'" (click)="selectedCat=''">All</button>
        <button *ngFor="let c of categories" class="btn btn-sm" [ngClass]="selectedCat===c ? 'btn-brand' : 'btn-outline-secondary'" (click)="selectedCat=c">{{ c }}</button>
      </div>

      <div class="row g-4">
        <div *ngFor="let item of filtered" class="col-md-6 col-lg-4">
          <div class="card-themed overflow-hidden h-100" style="cursor:pointer;" (click)="lightbox = item">
            <img [src]="item.imageUrl" [alt]="item.title" class="w-100" style="height:220px;object-fit:cover;" loading="lazy">
            <div class="p-3">
              <div class="fw-bold small">{{ item.title }}</div>
              <div class="text-muted" style="font-size:12px;">{{ item.caption || item.category }}</div>
            </div>
          </div>
        </div>
        <div *ngIf="!filtered.length" class="col-12 text-center text-muted py-5">No gallery photos published yet.</div>
      </div>
    </div>

    <div *ngIf="lightbox" class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex align-items-center justify-content-center p-3" style="z-index: 2000;" (click)="lightbox = null">
      <div class="bg-white rounded-4 p-3" style="max-width: 780px; width: 100%;" (click)="$event.stopPropagation()">
        <img [src]="lightbox.imageUrl" [alt]="lightbox.title" class="img-fluid rounded w-100 mb-2" style="max-height: 70vh; object-fit: contain;">
        <div class="d-flex justify-content-between align-items-center">
          <div><strong>{{ lightbox.title }}</strong> <span class="small text-muted ms-2">{{ lightbox.caption }}</span></div>
          <button class="btn btn-sm btn-dark" (click)="lightbox = null">Close</button>
        </div>
      </div>
    </div>
  `
})
export class GalleryComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  selectedCat = '';
  lightbox: any = null;

  constructor(private tenant: TenantService, private seo: SeoService) {}

  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) this.seo.setPageMeta(`Gallery | ${s.config.websiteName}`);
    });
  }

  get categories(): string[] {
    return Array.from(new Set((this.site?.gallery || []).map((g) => g.category || 'Facility')));
  }

  get filtered() {
    const list = this.site?.gallery || [];
    return this.selectedCat ? list.filter((g) => (g.category || 'Facility') === this.selectedCat) : list;
  }
}
