import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicDoctor } from '../../core/models/website.models';

@Component({
  selector: 'app-doctor-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container section-pad">
      <a routerLink="/doctors" class="small text-decoration-none text-muted">&larr; Back to All Doctors</a>

      <div *ngIf="loading" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      <div *ngIf="!loading && !doctor" class="alert alert-warning mt-3">Doctor profile not found.</div>

      <div *ngIf="!loading && doctor" class="row g-4 mt-2">
        <div class="col-lg-8">
          <div class="card-themed p-4 p-md-5">
            <div class="d-flex align-items-center gap-4 mb-4 flex-wrap">
              <img *ngIf="doctor.profileImageUrl" [src]="doctor.profileImageUrl" class="rounded-circle" width="96" height="96" style="object-fit:cover;">
              <div *ngIf="!doctor.profileImageUrl" class="rounded-circle bg-brand text-white d-flex align-items-center justify-content-center fw-bold" style="width:96px;height:96px;font-size:32px;">
                {{ doctor.fullName.charAt(4) || 'D' }}
              </div>
              <div>
                <span class="badge bg-light text-dark border mb-1">{{ doctor.availabilityStatus || 'Available' }}</span>
                <h2 class="fw-bold mb-1">{{ doctor.fullName }}</h2>
                <div class="text-brand fw-semibold">{{ doctor.specialization }} · {{ doctor.qualification }}</div>
                <div class="small text-muted mt-1">{{ doctor.experienceYears || 0 }} years experience <span *ngIf="doctor.registrationNumber">· Reg: {{ doctor.registrationNumber }}</span></div>
              </div>
            </div>

            <h5 class="fw-bold mb-2">About Doctor</h5>
            <p class="text-muted lh-lg">{{ doctor.description || 'Experienced medical specialist committed to personalized patient care.' }}</p>

            <h5 class="fw-bold mt-4 mb-3">Consultation Timings</h5>
            <div *ngIf="doctor.schedules?.length" class="list-group list-group-flush small">
              <div *ngFor="let sc of doctor.schedules" class="list-group-item px-0 d-flex justify-content-between">
                <strong>{{ sc.workingDays }}</strong>
                <span>{{ sc.startTime }} - {{ sc.endTime }} <span class="text-muted" *ngIf="sc.break1StartTime">(Break: {{ sc.break1StartTime }}-{{ sc.break1EndTime }})</span></span>
              </div>
            </div>
            <div *ngIf="!doctor.schedules?.length" class="small text-muted">Standard clinic consultation hours apply.</div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card-themed p-4 sticky-top" style="top: 100px;">
            <h5 class="fw-bold mb-3">Book Consultation</h5>
            <div class="d-flex justify-content-between small py-2 border-bottom" *ngIf="doctor.showConsultationFee && doctor.consultationFee != null">
              <span class="text-muted">Consultation Fee</span>
              <strong class="text-success fs-6">&#8377;{{ doctor.consultationFee }}</strong>
            </div>
            <div class="py-3 small text-muted" *ngIf="doctor.clinicName">
              <div class="fw-semibold text-dark">{{ doctor.clinicName }}</div>
              <div>{{ doctor.clinicAddress }}</div>
              <div *ngIf="doctor.clinicPhone">&#9742; {{ doctor.clinicPhone }}</div>
            </div>
            <a routerLink="/book-appointment" [queryParams]="{ doctorId: doctor.id, clinicId: doctor.clinicId }" class="btn btn-brand w-100 py-2">Select Time Slot &rarr;</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DoctorDetailsComponent implements OnInit {
  doctor: PublicDoctor | null = null;
  loading = true;

  constructor(private route: ActivatedRoute, private api: ApiService, private seo: SeoService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getPublicDoctor(id).subscribe({
      next: (doc) => {
        this.doctor = doc;
        this.loading = false;
        this.seo.setPageMeta(`${doc.fullName} — ${doc.specialization}`, doc.description || `Book appointment with ${doc.fullName}`);
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
