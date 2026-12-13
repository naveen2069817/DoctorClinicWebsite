import { APP_INITIALIZER, ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authTenantInterceptor } from './core/interceptors/auth.interceptor';
import { TenantService } from './core/tenant/tenant.service';

function initTenantFactory(tenantService: TenantService) {
  return () => tenantService.initializeTenant();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideHttpClient(withInterceptors([authTenantInterceptor])),
    {
      provide: APP_INITIALIZER,
      useFactory: initTenantFactory,
      deps: [TenantService],
      multi: true
    }
  ]
};
