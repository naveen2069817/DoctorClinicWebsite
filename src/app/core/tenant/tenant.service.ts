import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, catchError, firstValueFrom, of, switchMap, tap } from 'rxjs';
import { ApiService } from '../services/api.service';
import { PublicWebsitePayload, TenantResolution, ThemeId } from '../models/website.models';
import { SeoService } from '../services/seo.service';

@Injectable({ providedIn: 'root' })
export class TenantService {
  private resolutionSubject = new BehaviorSubject<TenantResolution | null>(null);
  resolution$ = this.resolutionSubject.asObservable();

  private websiteSubject = new BehaviorSubject<PublicWebsitePayload | null>(null);
  website$ = this.websiteSubject.asObservable();

  private themeSubject = new BehaviorSubject<ThemeId>('ModernMedical');
  theme$ = this.themeSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(true);
  loading$ = this.loadingSubject.asObservable();

  private unavailableSubject = new BehaviorSubject<string | null>(null);
  unavailableReason$ = this.unavailableSubject.asObservable();

  constructor(
    private api: ApiService,
    private seo: SeoService,
    @Inject(DOCUMENT) private document: Document
  ) {}

  getCurrentHost(): string {
    return window.location.host.toLowerCase().replace(/^www\./, '');
  }

  getWebsiteSnapshot(): PublicWebsitePayload | null {
    return this.websiteSubject.value;
  }

  getThemeSnapshot(): ThemeId {
    return this.themeSubject.value;
  }

  isUnavailable(): boolean {
    return !!this.unavailableSubject.value;
  }

  async initializeTenant(): Promise<void> {
    this.loadingSubject.next(true);
    this.unavailableSubject.next(null);

    try {
      const resolution = await firstValueFrom(this.api.resolveTenant());
      this.resolutionSubject.next(resolution);
      this.applyTheme(resolution.theme);

      const site = await firstValueFrom(this.api.getPublicWebsite());
      this.websiteSubject.next(site);
      this.applyTheme(site.theme || resolution.theme);

      if (site.config?.faviconUrl) {
        this.updateFavicon(site.config.faviconUrl);
      }

      this.seo.applyWebsiteDefaults(site);
      this.loadingSubject.next(false);
    } catch (err: any) {
      this.loadingSubject.next(false);
      const status = err?.status;
      if (status === 404) {
        this.unavailableSubject.next(`This domain (${this.getCurrentHost()}) is not registered on our healthcare platform.`);
      } else if (status === 403) {
        this.unavailableSubject.next(err?.error?.message || 'This hospital or clinic website is currently inactive.');
      } else if (status === 503) {
        this.unavailableSubject.next(err?.error?.message || 'This hospital website is currently undergoing maintenance.');
      } else {
        this.unavailableSubject.next('Unable to connect to the healthcare server. Please try again shortly.');
      }
    }
  }

  applyTheme(theme: ThemeId): void {
    const valid: ThemeId[] = ['ModernMedical', 'PremiumDoctor', 'HealthcareClinic', 'CorporateHospital'];
    const resolved: ThemeId = valid.includes(theme) ? theme : 'ModernMedical';
    this.themeSubject.next(resolved);
    const body = this.document.body;
    valid.forEach((t) => body.classList.remove(`theme-${t}`));
    body.classList.add(`theme-${resolved}`);
  }

  private updateFavicon(url: string): void {
    let link: HTMLLinkElement | null = this.document.querySelector("link[rel*='icon']");
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'icon';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }
}
