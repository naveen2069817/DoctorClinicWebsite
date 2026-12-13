import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { PublicWebsitePayload } from '../models/website.models';

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {}

  applyWebsiteDefaults(site: PublicWebsitePayload): void {
    const cfg = site.config;
    const siteName = cfg?.websiteName || site.tenant?.hospitalName || 'Medical Clinic';
    const desc = cfg?.seoDescription || cfg?.heroSubtitle || `Book appointments online at ${siteName}.`;
    this.setPageMeta(cfg?.seoTitle || siteName, desc, cfg?.heroImageUrl || cfg?.logoUrl);
    this.injectMedicalStructuredData(site);
  }

  setPageMeta(pageTitle: string, description?: string, ogImage?: string): void {
    this.title.setTitle(pageTitle);
    const desc = description || pageTitle;
    this.meta.updateTag({ name: 'description', content: desc });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: desc });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:url', content: window.location.href });
    if (ogImage) {
      this.meta.updateTag({ property: 'og:image', content: ogImage });
    }
    this.updateCanonicalUrl(window.location.href.split('?')[0]);
  }

  private updateCanonicalUrl(url: string): void {
    let link: HTMLLinkElement | null = this.document.querySelector("link[rel='canonical']");
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private injectMedicalStructuredData(site: PublicWebsitePayload): void {
    const scriptId = 'hospital-json-ld';
    let script = this.document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    const cfg = site.config;
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'MedicalClinic',
      name: cfg?.websiteName || site.tenant?.hospitalName,
      description: cfg?.seoDescription || cfg?.aboutContent || '',
      url: window.location.origin,
      telephone: cfg?.contactPhone || '',
      email: cfg?.contactEmail || '',
      address: cfg?.address || '',
      logo: cfg?.logoUrl || undefined
    };
    script.textContent = JSON.stringify(ld);
  }
}
