import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicDoctor, PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Our Doctors &amp; Specialists</h1>
        <p class="mb-0 opacity-75">Find the right specialist and book your appointment online.</p>
      </div>
    </div>

    <div class="container section-pad" *ngIf="site">
      <div class="row g-3 mb-4">
        <div class="col-md-5">
          <input class="form-control" [(ngModel)]="search" placeholder="Search doctor name or specialization...">
        </div>
        <div class="col-md-4">
          <select class="form-select" [(ngModel)]="selectedSpec">
            <option value="">All Specializations</option>
            <option *ngFor="let dep of site.departments" [value]="dep.name">{{ dep.name }}</option>
          </select>
        </div>
        <div class="col-md-3" *ngIf="site.clinics.length > 1">
          <select class="form-select" [(ngModel)]="selectedClinicId">
            <option value="">All Clinics</option>
            <option *ngFor="let c of site.clinics" [value]="c.id">{{ c.clinicName }}</option>
          </select>
        </div>
      </div>

      <div class="row g-4">
        <div *ngFor="let d of filteredDoctors" class="col-md-6 col-lg-4">
          <div class="card-themed p-4 h-100 d-flex flex-column">
            <div class="d-flex align-items-center gap-3 mb-3">
              <img *ngIf="d.profileImageUrl" [src]="d.profileImageUrl" class="rounded-circle" width="60" height="60" style="object-fit:cover;" [alt]="d.fullName">
              <div *ngIf="!d.profileImageUrl" class="rounded-circle bg-brand text-white d-flex align-items-center justify-content-center fw-bold" style="width:60px;height:60px;font-size:20px;">
                {{ d.firstName?.charAt(0) || 'D' }}
              </div>
              <div>
                <h5 class="fw-bold mb-0">{{ d.fullName }}</h5>
                <div class="small text-brand fw-semibold">{{ d.specialization }}</div>
              </div>
            </div>
            <div class="small text-muted mb-1">{{ d.qualification || 'MBBS' }} · {{ d.experienceYears || 0 }} yrs exp</div>
            <div class="small text-muted mb-2" *ngIf="d.clinicName">{{ d.clinicName }}</div>
            <p class="small text-muted flex-grow-1">{{ d.description || 'Specialist consultation and care.' }}</p>
            <div class="d-flex justify-content-between align-items-center small border-top pt-2 mb-3">
              <span class="text-muted">{{ d.availableTimings }}</span>
              <strong *ngIf="d.showConsultationFee && d.consultationFee != null" class="text-success">&#8377;{{ d.consultationFee }}</strong>
            </div>
            <div class="d-flex gap-2">
              <a [routerLink]="['/doctors', d.id]" class="btn btn-outline-secondary btn-sm flex-grow-1">View Profile</a>
              <a routerLink="/book-appointment" [queryParams]="{ doctorId: d.id }" class="btn btn-brand btn-sm flex-grow-1">Book Appointment</a>
            </div>
          </div>
        </div>
        <div *ngIf="!filteredDoctors.length" class="col-12 text-center text-muted py-5">No matching doctors found.</div>
      </div>
    </div>
  `
})
export class DoctorsComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  search = '';
  selectedSpec = '';
  selectedClinicId = '';

  constructor(private tenant: TenantService, private seo: SeoService) {}

  ngOnInit(): void {
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) this.seo.setPageMeta(`Doctors | ${s.config.websiteName}`, `Browse doctors and book consultations at ${s.config.websiteName}.`);
    });
  }

  get filteredDoctors(): PublicDoctor[] {
    const list = this.site?.doctors || [];
    const term = this.search.trim().toLowerCase();
    return list.filter((d) => {
      const matchText = !term || d.fullName.toLowerCase().includes(term) || d.specialization.toLowerCase().includes(term);
      const matchSpec = !this.selectedSpec || d.specialization === this.selectedSpec;
      const matchClinic = !this.selectedClinicId || String(d.clinicId) === String(this.selectedClinicId);
      return matchText && matchSpec && matchClinic;
    });
  }
}
