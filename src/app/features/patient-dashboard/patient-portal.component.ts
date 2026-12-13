import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/authentication/auth.service';
import { ApiService } from '../../core/services/api.service';
import { TenantService } from '../../core/tenant/tenant.service';
import { PortalChatComponent } from '../../shared/components/portal-chat.component';

@Component({
  selector: 'app-patient-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PortalChatComponent],
  template: `
    <div class="min-vh-100 bg-light">
      <nav class="navbar navbar-expand-lg navbar-dark bg-brand shadow-sm">
        <div class="container">
          <a class="navbar-brand fw-bold" routerLink="/">{{ siteName }} · Patient Portal</a>
          <div class="d-flex align-items-center gap-3 small text-white">
            <a routerLink="/book-appointment" class="btn btn-light btn-sm fw-semibold">+ Book Appointment</a>
            <span>{{ auth.getSession()?.name }}</span>
            <button class="btn btn-outline-light btn-sm" (click)="logout()">Logout</button>
          </div>
        </div>
      </nav>

      <div class="container py-4">
        <ul class="nav nav-pills mb-4 gap-2">
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='appointments'" (click)="tab='appointments'">Appointments ({{ appointments.length }})</button></li>
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='chat'" (click)="tab='chat'">Chat with Doctor</button></li>
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='notifications'" (click)="tab='notifications'">Notifications ({{ unreadNotifs }})</button></li>
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='profile'" (click)="tab='profile'">Profile &amp; Password</button></li>
        </ul>

        <!-- APPOINTMENTS -->
        <div *ngIf="tab==='appointments'" class="card border-0 shadow-sm">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h6 class="mb-0 fw-bold">My Appointments &amp; History</h6>
            <a routerLink="/book-appointment" class="btn btn-brand btn-sm">New Booking</a>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr><th>Code</th><th>Doctor</th><th>Clinic</th><th>Date / Time</th><th>Status</th><th class="text-end">Actions</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let a of appointments">
                  <td><code>{{ a.bookingCode }}</code></td>
                  <td class="fw-semibold">{{ a.doctorName }}<div class="text-muted">{{ a.specialization }}</div></td>
                  <td>{{ a.clinicName }}</td>
                  <td>{{ a.appointmentDate | date:'mediumDate' }} · <strong>{{ a.appointmentTime }}</strong></td>
                  <td><span class="badge bg-primary">{{ a.status }}</span></td>
                  <td class="text-end">
                    <button *ngIf="a.status==='Pending' || a.status==='Confirmed'" class="btn btn-outline-danger btn-sm" (click)="cancel(a)">Cancel</button>
                  </td>
                </tr>
                <tr *ngIf="!appointments.length"><td colspan="6" class="text-center text-muted py-4">No appointments booked yet.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- CHAT -->
        <app-portal-chat *ngIf="tab==='chat'"></app-portal-chat>

        <!-- NOTIFICATIONS -->
        <div *ngIf="tab==='notifications'" class="card border-0 shadow-sm">
          <div class="card-header bg-white py-3 d-flex justify-content-between">
            <h6 class="mb-0 fw-bold">Notifications</h6>
            <button class="btn btn-sm btn-outline-secondary" (click)="markAllRead()">Mark all read</button>
          </div>
          <div class="list-group list-group-flush small">
            <div *ngFor="let n of notifications" class="list-group-item" [class.bg-light]="!n.isRead">
              <div class="fw-semibold">{{ n.title }}</div>
              <div class="text-muted">{{ n.message }}</div>
              <div style="font-size:11px;" class="text-muted mt-1">{{ n.createdDate | date:'short' }}</div>
            </div>
            <div *ngIf="!notifications.length" class="list-group-item text-center text-muted py-4">No notifications.</div>
          </div>
        </div>

        <!-- PROFILE -->
        <div *ngIf="tab==='profile'" class="card border-0 shadow-sm p-4" style="max-width: 540px;">
          <h5 class="fw-bold mb-3">My Profile</h5>
          <dl class="row small mb-4">
            <dt class="col-4 text-muted">Name</dt><dd class="col-8 fw-semibold">{{ auth.getSession()?.name }}</dd>
            <dt class="col-4 text-muted">Email</dt><dd class="col-8">{{ auth.getSession()?.email }}</dd>
            <dt class="col-4 text-muted">Phone</dt><dd class="col-8">{{ auth.getSession()?.phone || '—' }}</dd>
          </dl>
          <a routerLink="/change-password" class="btn btn-outline-brand btn-sm">Change Password</a>
        </div>
      </div>
    </div>
  `
})
export class PatientPortalComponent implements OnInit {
  tab: 'appointments' | 'chat' | 'notifications' | 'profile' = 'appointments';
  appointments: any[] = [];
  notifications: any[] = [];
  unreadNotifs = 0;

  get siteName(): string {
    return this.tenant.getWebsiteSnapshot()?.config?.websiteName || 'Clinic';
  }

  constructor(
    public auth: AuthService,
    private api: ApiService,
    private tenant: TenantService
  ) {}

  ngOnInit(): void {
    this.auth.refreshMe().subscribe({ error: () => {} });
    this.loadAppointments();
    this.loadNotifications();
  }

  loadAppointments(): void {
    this.api.getAppointments().subscribe({ next: (res) => (this.appointments = res || []) });
  }

  loadNotifications(): void {
    this.api.getNotifications().subscribe({
      next: (res) => {
        this.notifications = res.items || [];
        this.unreadNotifs = res.unreadCount || 0;
      }
    });
  }

  cancel(a: any): void {
    if (!confirm(`Cancel appointment ${a.bookingCode}?`)) return;
    this.api.cancelAppointment(a.id, 'Cancelled by patient').subscribe(() => this.loadAppointments());
  }

  markAllRead(): void {
    this.api.markAllNotificationsRead().subscribe(() => this.loadNotifications());
  }

  logout(): void {
    this.auth.logout(true);
  }
}
