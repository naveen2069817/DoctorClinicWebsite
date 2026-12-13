import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Medical Departments</h1>
        <p class="mb-0 opacity-75">Explore our specialized clinical departments and medical teams.</p>
      </div>
    </div>
    <div class="container section-pad" *ngIf="site">
      <div class="row g-4">
        <div *ngFor="let dep of site.departments" class="col-md-6 col-lg-4">
          <div class="card-themed p-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold text-brand mb-0">{{ dep.name }}</h5>
              <span class="badge bg-light text-dark border">{{ dep.doctorCount }} Doctor(s)</span>
            </div>
            <ul class="list-unstyled small mb-3">
              <li *ngFor="let doc of dep.doctors" class="py-1 border-bottom">
                <a [routerLink]="['/doctors', doc.id]" class="text-decoration-none text-dark fw-semibold">{{ doc.fullName }}</a>
                <span class="text-muted"> · {{ doc.qualification }}</span>
              </li>
            </ul>
            <a routerLink="/book-appointment" class="btn btn-brand btn-sm w-100">Book in {{ dep.name }}</a>
          </div>
        </div>
        <div *ngIf="!site.departments.length" class="col-12 text-center text-muted py-5">Departments will appear once specialists are published.</div>
      </div>
    </div>
  `
})
export class DepartmentsComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  constructor(private tenant: TenantService, private seo: SeoService) {}
  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) this.seo.setPageMeta(`Departments | ${s.config.websiteName}`);
    });
  }
}
