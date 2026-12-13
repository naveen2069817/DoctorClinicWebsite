import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PublicDoctor, PublicWebsitePayload, TenantResolution } from '../models/website.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Tenant Resolution & Public Website (Read-only published tenant content)
  resolveTenant(): Observable<TenantResolution> {
    return this.http.get<TenantResolution>(`${this.base}/public/tenant/resolve`);
  }

  getPublicWebsite(): Observable<PublicWebsitePayload> {
    return this.http.get<PublicWebsitePayload>(`${this.base}/public/website`);
  }

  getPublicDoctor(id: number): Observable<PublicDoctor> {
    return this.http.get<PublicDoctor>(`${this.base}/public/doctors/${id}`);
  }

  submitContactForm(payload: { fullName: string; email?: string; phone: string; subject?: string; message: string }): Observable<any> {
    return this.http.post(`${this.base}/public/contact`, payload);
  }

  // Availability & Appointments (Reusing existing DocAppointWebApi)
  getAvailableSlots(doctorId: number, date: string, clinicId?: number): Observable<any> {
    let params = new HttpParams().set('doctorId', doctorId).set('date', date);
    if (clinicId) params = params.set('clinicId', clinicId);
    return this.http.get(`${this.base}/availability/slots`, { params });
  }

  publicBookAppointment(payload: any): Observable<any> {
    return this.http.post(`${this.base}/appointments/public-book`, payload);
  }

  bookAuthenticatedAppointment(payload: any): Observable<any> {
    return this.http.post(`${this.base}/appointments`, payload);
  }

  getAppointments(filters: any = {}): Observable<any[]> {
    let params = new HttpParams();
    Object.keys(filters).forEach((k) => {
      if (filters[k] !== null && filters[k] !== undefined && filters[k] !== '') params = params.set(k, filters[k]);
    });
    return this.http.get<any[]>(`${this.base}/appointments`, { params });
  }

  updateAppointmentStatus(id: number, payload: { status: string; reason?: string; consultationNotes?: string }): Observable<any> {
    return this.http.patch(`${this.base}/appointments/${id}/status`, payload);
  }

  cancelAppointment(id: number, reason: string): Observable<any> {
    return this.http.patch(`${this.base}/appointments/${id}/cancel`, { status: 'Cancelled', reason });
  }

  rescheduleAppointment(id: number, newDate: string, newTime: string, reason = ''): Observable<any> {
    return this.http.patch(`${this.base}/appointments/${id}/reschedule`, { newDate, newTime, reason });
  }

  // Dashboard, Patients, Doctor Availability, Notifications
  getDashboard(): Observable<any> {
    return this.http.get(`${this.base}/dashboard`);
  }

  getPatients(search = ''): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/patients`, { params: search ? { search } : {} });
  }

  getPatientDetails(id: number): Observable<any> {
    return this.http.get(`${this.base}/patients/${id}`);
  }

  getAvailabilities(doctorId?: number): Observable<any> {
    const params = doctorId ? new HttpParams().set('doctorId', doctorId) : undefined;
    return this.http.get(`${this.base}/availability`, { params });
  }

  saveAvailability(payload: any): Observable<any> {
    return this.http.post(`${this.base}/availability`, payload);
  }

  deleteAvailability(id: number): Observable<any> {
    return this.http.delete(`${this.base}/availability/${id}`);
  }

  getNotifications(take = 30): Observable<any> {
    return this.http.get(`${this.base}/notifications`, { params: { take } });
  }

  markNotificationRead(id: number): Observable<any> {
    return this.http.patch(`${this.base}/notifications/${id}/read`, {});
  }

  markAllNotificationsRead(): Observable<any> {
    return this.http.post(`${this.base}/notifications/read-all`, {});
  }
}
