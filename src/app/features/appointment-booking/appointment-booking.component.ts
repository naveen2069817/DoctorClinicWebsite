import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/authentication/auth.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload } from '../../core/models/website.models';

@Component({
  selector: 'app-appointment-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="bg-brand text-white py-5">
      <div class="container">
        <h1 class="fw-bold mb-1">Book an Appointment</h1>
        <p class="mb-0 opacity-75">Choose a specialist, select a live available time slot, and confirm instantly.</p>
      </div>
    </div>

    <div class="container section-pad" *ngIf="site">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="card-themed p-4 p-md-5">
            <!-- Mode Notice -->
            <div *ngIf="!confirmation" class="alert alert-light border d-flex justify-content-between align-items-center flex-wrap gap-2 small mb-4">
              <div *ngIf="!auth.isAuthenticated()">
                Booking as <strong>Guest</strong> (no account required). Already have a patient account?
              </div>
              <div *ngIf="auth.isAuthenticated()">
                Signed in as <strong>{{ auth.getSession()?.name }}</strong> ({{ auth.getSession()?.email }})
              </div>
              <a *ngIf="!auth.isAuthenticated()" routerLink="/login" [queryParams]="{ returnUrl: '/book-appointment' }" class="btn btn-sm btn-outline-brand">Sign In</a>
              <a *ngIf="auth.isAuthenticated()" routerLink="/patient/dashboard" class="btn btn-sm btn-outline-brand">My Appointments</a>
            </div>

            <!-- Booking Confirmation -->
            <div *ngIf="confirmation" class="text-center py-4">
              <div class="d-inline-flex align-items-center justify-content-center bg-success text-white rounded-circle mb-3" style="width:64px;height:64px;font-size:28px;">&#10003;</div>
              <h3 class="fw-bold text-success mb-2">Appointment Confirmed!</h3>
              <p class="text-muted mb-3">Your slot has been reserved in the clinic schedule.</p>
              <div class="bg-light rounded-3 p-4 mx-auto text-start small mb-4" style="max-width:440px;">
                <div class="d-flex justify-content-between py-1"><span>Booking Code</span><strong class="fs-6 text-brand">{{ confirmation.bookingCode }}</strong></div>
                <div class="d-flex justify-content-between py-1"><span>Doctor</span><strong>{{ confirmation.doctorName }}</strong></div>
                <div class="d-flex justify-content-between py-1"><span>Clinic</span><strong>{{ confirmation.clinicName }}</strong></div>
                <div class="d-flex justify-content-between py-1"><span>Date</span><strong>{{ confirmation.appointmentDate | date:'fullDate' }}</strong></div>
                <div class="d-flex justify-content-between py-1"><span>Time Slot</span><strong>{{ confirmation.displayTime || confirmation.appointmentTime }}</strong></div>
                <div class="d-flex justify-content-between py-1"><span>Status</span><span class="badge bg-primary">{{ confirmation.status }}</span></div>
              </div>
              <div class="d-flex justify-content-center gap-2">
                <button class="btn btn-brand" (click)="resetBooking()">Book Another Slot</button>
                <a routerLink="/" class="btn btn-outline-secondary">Return Home</a>
              </div>
            </div>

            <!-- Booking Form -->
            <form *ngIf="!confirmation" [formGroup]="form" (ngSubmit)="submit()">
              <div class="row g-3">
                <div class="col-md-6" *ngIf="site.clinics.length > 1">
                  <label class="form-label small fw-semibold">Select Clinic *</label>
                  <select class="form-select" formControlName="clinicId" (change)="onDoctorOrDateChange()">
                    <option *ngFor="let c of site.clinics" [ngValue]="c.id">{{ c.clinicName }}</option>
                  </select>
                </div>

                <div [ngClass]="site.clinics.length > 1 ? 'col-md-6' : 'col-md-6'">
                  <label class="form-label small fw-semibold">Select Doctor *</label>
                  <select class="form-select" formControlName="doctorId" (change)="onDoctorOrDateChange()">
                    <option [ngValue]="null">Choose a Doctor</option>
                    <option *ngFor="let d of site.doctors" [ngValue]="d.id">{{ d.fullName }} — {{ d.specialization }}</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Appointment Date *</label>
                  <input type="date" class="form-control" formControlName="appointmentDate" [min]="today" (change)="loadSlots()">
                </div>

                <!-- Live Slots Picker -->
                <div class="col-12">
                  <label class="form-label small fw-semibold d-block">Available Time Slots *</label>
                  <div *ngIf="loadingSlots" class="small text-muted py-2">Fetching live doctor schedule...</div>
                  <div *ngIf="!loadingSlots && slotNotice" class="alert alert-warning py-2 small">{{ slotNotice }}</div>
                  <div *ngIf="!loadingSlots && slots.length" class="d-flex flex-wrap gap-2">
                    <button type="button" *ngFor="let s of slots" class="btn btn-sm"
                            [disabled]="s.status !== 'available'"
                            [ngClass]="{
                              'btn-brand': form.get('appointmentTime')?.value === s.timeString,
                              'btn-outline-success': form.get('appointmentTime')?.value !== s.timeString && s.status === 'available',
                              'btn-light text-muted border': s.status === 'booked',
                              'btn-warning text-dark opacity-75': s.status === 'break'
                            }"
                            (click)="form.patchValue({ appointmentTime: s.timeString })">
                      {{ s.displayTime }}
                      <span *ngIf="s.status !== 'available'" class="ms-1" style="font-size:11px;">({{ s.reason || s.status }})</span>
                    </button>
                  </div>
                </div>

                <!-- Guest Details (only shown when not logged in) -->
                <ng-container *ngIf="!auth.isAuthenticated()">
                  <div class="col-12 pt-2"><hr class="my-1"><div class="small fw-bold text-brand">Patient Contact Details (Guest Booking)</div></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">First Name *</label><input class="form-control" formControlName="patientFirstName"></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Last Name</label><input class="form-control" formControlName="patientLastName"></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Phone Number *</label><input class="form-control" formControlName="patientPhone"></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Email (Optional)</label><input type="email" class="form-control" formControlName="patientEmail"></div>
                </ng-container>

                <div class="col-12">
                  <label class="form-label small fw-semibold">Reason for Visit / Symptoms</label>
                  <textarea rows="2" class="form-control" formControlName="reason" placeholder="e.g. Routine checkup, consultation, follow-up"></textarea>
                </div>
              </div>

              <div *ngIf="errorMessage" class="alert alert-danger py-2 small mt-3">{{ errorMessage }}</div>

              <button type="submit" class="btn btn-brand btn-lg w-100 mt-4" [disabled]="submitting || form.invalid">
                {{ submitting ? 'Validating & Booking Slot...' : 'Confirm Appointment' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AppointmentBookingComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  form: FormGroup;
  today = new Date().toISOString().substring(0, 10);
  slots: any[] = [];
  loadingSlots = false;
  slotNotice = '';
  submitting = false;
  errorMessage = '';
  confirmation: any = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private tenant: TenantService,
    private api: ApiService,
    public auth: AuthService,
    private seo: SeoService
  ) {
    this.form = this.fb.group({
      clinicId: [null],
      doctorId: [null, Validators.required],
      appointmentDate: [this.today, Validators.required],
      appointmentTime: ['', Validators.required],
      patientFirstName: [''],
      patientLastName: [''],
      patientPhone: [''],
      patientEmail: [''],
      reason: ['']
    });
  }

  ngOnInit(): void {
    this.applyGuestValidators();

    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (!s) return;
      this.seo.setPageMeta(`Book Appointment | ${s.config.websiteName}`);

      const qpDoc = Number(this.route.snapshot.queryParamMap.get('doctorId') || 0);
      const qpClinic = Number(this.route.snapshot.queryParamMap.get('clinicId') || 0);

      if (qpClinic) this.form.patchValue({ clinicId: qpClinic });
      else if (s.clinics.length === 1) this.form.patchValue({ clinicId: s.clinics[0].id });

      if (qpDoc) {
        this.form.patchValue({ doctorId: qpDoc });
        this.loadSlots();
      } else if (s.doctors.length === 1) {
        this.form.patchValue({ doctorId: s.doctors[0].id });
        this.loadSlots();
      }
    });
  }

  private applyGuestValidators(): void {
    if (!this.auth.isAuthenticated()) {
      this.form.get('patientFirstName')?.setValidators([Validators.required]);
      this.form.get('patientPhone')?.setValidators([Validators.required]);
    } else {
      this.form.get('patientFirstName')?.clearValidators();
      this.form.get('patientPhone')?.clearValidators();
    }
    this.form.get('patientFirstName')?.updateValueAndValidity();
    this.form.get('patientPhone')?.updateValueAndValidity();
  }

  onDoctorOrDateChange(): void {
    this.form.patchValue({ appointmentTime: '' });
    this.loadSlots();
  }

  loadSlots(): void {
    const doctorId = this.form.get('doctorId')?.value;
    const date = this.form.get('appointmentDate')?.value;
    const clinicId = this.form.get('clinicId')?.value;
    if (!doctorId || !date) return;

    this.loadingSlots = true;
    this.slotNotice = '';
    this.api.getAvailableSlots(doctorId, date, clinicId || undefined).subscribe({
      next: (res) => {
        this.loadingSlots = false;
        this.slots = res.slots || [];
        if (!res.isAvailable) this.slotNotice = res.unavailableReason || 'No available slots on this date.';
      },
      error: () => {
        this.loadingSlots = false;
        this.slots = [];
      }
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.submitting = true;
    this.errorMessage = '';

    const val = this.form.value;
    const effectiveClinicId = val.clinicId || this.site?.clinics?.[0]?.id;

    const req$ = this.auth.isAuthenticated()
      ? this.api.bookAuthenticatedAppointment({
          doctorId: val.doctorId,
          clinicId: effectiveClinicId,
          appointmentDate: val.appointmentDate,
          appointmentTime: val.appointmentTime,
          reason: val.reason,
          bookingSource: 'Online'
        })
      : this.api.publicBookAppointment({
          clinicId: effectiveClinicId,
          doctorId: val.doctorId,
          appointmentDate: val.appointmentDate,
          appointmentTime: val.appointmentTime,
          patientFirstName: val.patientFirstName,
          patientLastName: val.patientLastName,
          patientPhone: val.patientPhone,
          patientEmail: val.patientEmail,
          reason: val.reason
        });

    req$.subscribe({
      next: (res) => {
        this.submitting = false;
        this.confirmation = res;
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err?.error?.message || 'Unable to book this slot. Please try another time.';
        this.loadSlots();
      }
    });
  }

  resetBooking(): void {
    this.confirmation = null;
    this.form.patchValue({ appointmentTime: '', reason: '' });
    this.loadSlots();
  }
}
