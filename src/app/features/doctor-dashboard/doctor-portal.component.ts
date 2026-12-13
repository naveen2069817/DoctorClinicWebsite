import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/authentication/auth.service';
import { ApiService } from '../../core/services/api.service';
import { TenantService } from '../../core/tenant/tenant.service';
import { PortalChatComponent } from '../../shared/components/portal-chat.component';

@Component({
  selector: 'app-doctor-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PortalChatComponent],
  template: `
    <div class="min-vh-100 bg-light">
      <nav class="navbar navbar-expand-lg navbar-dark bg-brand shadow-sm">
        <div class="container">
          <a class="navbar-brand fw-bold" routerLink="/">{{ siteName }} · Doctor Portal</a>
          <div class="d-flex align-items-center gap-3 small text-white">
            <span>{{ auth.getSession()?.name }}</span>
            <a routerLink="/change-password" class="btn btn-outline-light btn-sm">Password</a>
            <button class="btn btn-light btn-sm fw-semibold" (click)="logout()">Logout</button>
          </div>
        </div>
      </nav>

      <div class="container py-4">
        <div class="row g-3 mb-4" *ngIf="dashboard">
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><div class="small text-muted">Today's Appointments</div><div class="fs-3 fw-bold">{{ dashboard.todaysAppointments ?? 0 }}</div></div></div></div>
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><div class="small text-muted">Upcoming</div><div class="fs-3 fw-bold text-primary">{{ dashboard.upcomingPatients ?? dashboard.upcomingAppointments ?? 0 }}</div></div></div></div>
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><div class="small text-muted">Completed</div><div class="fs-3 fw-bold text-success">{{ dashboard.completedConsultations ?? dashboard.completedAppointments ?? 0 }}</div></div></div></div>
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><div class="small text-muted">Unread Messages</div><div class="fs-3 fw-bold text-danger">{{ dashboard.unreadChatCount ?? 0 }}</div></div></div></div>
        </div>

        <ul class="nav nav-pills mb-4 gap-2">
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='appointments'" (click)="tab='appointments'">Appointments &amp; Consultations</button></li>
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='availability'" (click)="tab='availability'">Availability &amp; Leave</button></li>
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='chat'" (click)="tab='chat'">Patient Chat</button></li>
          <li class="nav-item"><button class="nav-link" [class.active]="tab==='notifications'" (click)="tab='notifications'">Notifications ({{ unreadNotifs }})</button></li>
        </ul>

        <!-- APPOINTMENTS MANAGEMENT -->
        <div *ngIf="tab==='appointments'" class="card border-0 shadow-sm">
          <div class="card-header bg-white py-3 fw-bold">Scheduled Consultations ({{ appointments.length }})</div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr><th>Code</th><th>Patient</th><th>Date / Time</th><th>Reason</th><th>Status</th><th class="text-end">Update Status</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let a of appointments">
                  <td><code>{{ a.bookingCode }}</code></td>
                  <td class="fw-semibold">{{ a.patientName }}<div class="text-muted">{{ a.patientPhone }}</div></td>
                  <td>{{ a.appointmentDate | date:'mediumDate' }} · <strong>{{ a.appointmentTime }}</strong></td>
                  <td>{{ a.reason || '—' }}</td>
                  <td><span class="badge bg-info">{{ a.status }}</span></td>
                  <td class="text-end">
                    <div class="btn-group btn-group-sm">
                      <button *ngIf="a.status==='Pending'" class="btn btn-outline-primary" (click)="setStatus(a, 'Confirmed')">Confirm</button>
                      <button *ngIf="a.status==='Confirmed' || a.status==='CheckedIn'" class="btn btn-success" (click)="setStatus(a, 'Completed')">Complete</button>
                      <button *ngIf="a.status!=='Cancelled' && a.status!=='Completed'" class="btn btn-outline-danger" (click)="setStatus(a, 'Cancelled')">Cancel</button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="!appointments.length"><td colspan="6" class="text-center text-muted py-4">No appointments assigned yet.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- AVAILABILITY & LEAVE -->
        <div *ngIf="tab==='availability'" class="card border-0 shadow-sm">
          <div class="card-header bg-white py-3 fw-bold">My Availability Schedules &amp; Leave</div>
          <div class="table-responsive">
            <table class="table table-sm align-middle mb-0 small">
              <thead class="table-light"><tr><th>Type</th><th>Working Days</th><th>Date Range</th><th>Hours</th><th>Slot</th></tr></thead>
              <tbody>
                <tr *ngFor="let av of availabilities">
                  <td><span class="badge" [ngClass]="av.onLeave ? 'bg-danger' : 'bg-success'">{{ av.onLeave ? 'On Leave' : av.scheduleType }}</span></td>
                  <td>{{ av.workingDays }}</td>
                  <td>{{ av.fromDate | date:'mediumDate' }} - {{ av.toDate | date:'mediumDate' }}</td>
                  <td>{{ av.onLeave ? 'Unavailable' : (av.startTime + ' - ' + av.endTime) }}</td>
                  <td>{{ av.slotDurationMinutes }} min</td>
                </tr>
                <tr *ngIf="!availabilities.length"><td colspan="5" class="text-center text-muted py-4">Standard schedule active.</td></tr>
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
            </div>
            <div *ngIf="!notifications.length" class="list-group-item text-center text-muted py-4">No notifications.</div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DoctorPortalComponent implements OnInit {
  tab: 'appointments' | 'availability' | 'chat' | 'notifications' = 'appointments';
  dashboard: any = null;
  appointments: any[] = [];
  availabilities: any[] = [];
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
    this.auth.refreshMe().subscribe({
      next: () => this.loadAvailability(),
      error: () => this.loadAvailability()
    });
    this.api.getDashboard().subscribe({ next: (d) => (this.dashboard = d) });
    this.loadAppointments();
    this.loadNotifications();
  }

  loadAppointments(): void {
    this.api.getAppointments().subscribe({ next: (res) => (this.appointments = res || []) });
  }

  loadAvailability(): void {
    const docId = this.auth.getSession()?.doctorId || undefined;
    this.api.getAvailabilities(docId).subscribe({ next: (res) => (this.availabilities = res?.data || []) });
  }

  loadNotifications(): void {
    this.api.getNotifications().subscribe({
      next: (res) => {
        this.notifications = res.items || [];
        this.unreadNotifs = res.unreadCount || 0;
      }
    });
  }

  setStatus(a: any, status: string): void {
    this.api.updateAppointmentStatus(a.id, { status }).subscribe(() => this.loadAppointments());
  }

  markAllRead(): void {
    this.api.markAllNotificationsRead().subscribe(() => this.loadNotifications());
  }

  logout(): void {
    this.auth.logout(true);
  }
}
