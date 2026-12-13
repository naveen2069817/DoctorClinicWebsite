import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserSession } from '../models/website.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly STORAGE_KEY = 'dcw_tenant_auth_session';
  private sessionSubject = new BehaviorSubject<UserSession | null>(this.readSession());
  session$ = this.sessionSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  private readSession(): UserSession | null {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private saveSession(s: UserSession): void {
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(s));
    this.sessionSubject.next(s);
  }

  login(emailOrPhone: string, password: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, { emailOrPhone, password }).pipe(
      tap((res) => {
        const session: UserSession = {
          accessToken: res.accessToken || res.token,
          refreshToken: res.refreshToken,
          mustChangePassword: !!res.mustChangePassword,
          userId: Number(res.user?.id || res.userId || 0),
          name: res.user?.name || res.userName || '',
          email: res.user?.email || res.email || '',
          phone: res.user?.phone || res.phone || '',
          roles: res.roles || (res.role ? [res.role] : []),
          permissions: res.permissions || [],
          tenantDomain: res.tenant?.domain
        };
        this.saveSession(session);
      })
    );
  }

  registerPatient(payload: { name: string; email: string; phone: string; password: string; gender?: string; dateOfBirth?: string }): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/register`, payload);
  }

  refreshMe(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/auth/me`).pipe(
      tap((me) => {
        const cur = this.sessionSubject.value;
        if (cur) {
          this.saveSession({
            ...cur,
            name: me.name,
            email: me.email,
            phone: me.phone,
            mustChangePassword: !!me.mustChangePassword,
            roles: me.roles || [],
            permissions: me.permissions || [],
            doctorId: me.doctorId,
            patientId: me.patientId
          });
        }
      })
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword }).pipe(
      tap((res) => {
        const cur = this.sessionSubject.value;
        if (cur) {
          this.saveSession({
            ...cur,
            accessToken: res.accessToken || res.token || cur.accessToken,
            mustChangePassword: false,
            roles: res.roles || cur.roles,
            permissions: res.permissions || cur.permissions
          });
        }
      })
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email });
  }

  resetPassword(email: string, resetToken: string, newPassword: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/reset-password`, { email, resetToken, newPassword });
  }

  createAdminHandoffCode(): Observable<{ code: string; expiresInSeconds: number; tenantDomain: string }> {
    return this.http.post<any>(`${environment.apiUrl}/auth/admin-handoff`, {});
  }

  logout(redirect = true): void {
    const token = this.getToken();
    if (token) {
      this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe({ error: () => {} });
    }
    sessionStorage.removeItem(this.STORAGE_KEY);
    this.sessionSubject.next(null);
    if (redirect) this.router.navigate(['/login']);
  }

  getSession(): UserSession | null {
    return this.sessionSubject.value;
  }

  getToken(): string | null {
    return this.sessionSubject.value?.accessToken || null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return !payload.exp || Date.now() < payload.exp * 1000;
    } catch {
      return false;
    }
  }

  hasRole(role: string): boolean {
    const roles = this.sessionSubject.value?.roles || [];
    return roles.some((r) => r.toLowerCase() === role.toLowerCase());
  }

  isAdminOrStaff(): boolean {
    return this.hasRole('Client Admin') || this.hasRole('Receptionist') || this.hasRole('Nurse') || this.hasRole('Staff');
  }

  isDoctor(): boolean {
    return this.hasRole('Doctor');
  }

  isPatient(): boolean {
    return this.hasRole('Patient');
  }
}
