import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../authentication/auth.service';
import { TenantService } from '../tenant/tenant.service';

export const authTenantInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const tenant = inject(TenantService);
  const router = inject(Router);

  let headers = req.headers;

  // Send browser host (e.g., localhost:4200 or applehospital.com) — backend validates strictly against Master DB!
  const currentHost = tenant.getCurrentHost();
  if (currentHost) {
    headers = headers.set('X-Tenant-Domain', currentHost);
  }

  const token = auth.getToken();
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  return next(req.clone({ headers })).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/login') && !req.url.includes('/public')) {
        auth.logout(true);
      } else if (err.status === 403 && err.error?.code === 'MUST_CHANGE_PASSWORD') {
        router.navigate(['/change-password']);
      }
      return throwError(() => err);
    })
  );
};
