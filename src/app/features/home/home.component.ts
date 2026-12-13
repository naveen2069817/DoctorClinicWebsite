import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { SeoService } from '../../core/services/seo.service';
import { PublicWebsitePayload, ThemeId } from '../../core/models/website.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <ng-container *ngIf="site">
      <!-- ==================== THEME-SPECIFIC HERO SECTIONS ==================== -->

      <!-- 1. MODERN MEDICAL HERO: Split Medical Blue Gradient + Floating Care Card -->
      <section *ngIf="theme === 'ModernMedical'" class="hero-mm text-white py-5">
        <div class="container py-lg-5">
          <div class="row align-items-center g-5">
            <div class="col-lg-7">
              <span class="badge bg-white text-primary px-3 py-2 rounded-pill mb-3 fw-semibold">{{ site.config.tagline || 'Modern Healthcare' }}</span>
              <h1 class="display-4 fw-bold mb-3">{{ site.config.heroTitle || site.config.websiteName }}</h1>
              <p class="lead opacity-90 mb-4">{{ site.config.heroSubtitle }}</p>
              <div class="d-flex flex-wrap gap-3">
                <a routerLink="/book-appointment" class="btn btn-light btn-lg fw-bold text-primary px-4">{{ site.config.heroPrimaryCtaText || 'Book Appointment' }}</a>
                <a routerLink="/doctors" class="btn btn-outline-light btn-lg px-4">{{ site.config.heroSecondaryCtaText || 'Meet Our Doctors' }}</a>
              </div>
            </div>
            <div class="col-lg-5">
              <div class="bg-white text-dark rounded-4 p-4 shadow-lg">
                <img *ngIf="site.config.heroImageUrl" [src]="site.config.heroImageUrl" class="img-fluid rounded-3 mb-3 w-100" style="max-height:220px;object-fit:cover;" alt="Clinic">
                <h5 class="fw-bold mb-2">Quick Clinic Access</h5>
                <p class="small text-muted mb-3">{{ site.config.workingHoursText || 'Mon - Sat: 09:00 AM - 06:00 PM' }}</p>
                <div class="d-flex justify-content-between small py-2 border-top" *ngIf="site.config.contactPhone">
                  <span class="text-muted">Helpline</span><strong>{{ site.config.contactPhone }}</strong>
                </div>
                <div class="d-flex justify-content-between small py-2 border-top" *ngIf="site.clinics.length">
                  <span class="text-muted">Locations</span><strong>{{ site.clinics.length }} Clinic(s)</strong>
                </div>
                <a routerLink="/book-appointment" class="btn btn-brand w-100 mt-3">Check Live Slots &rarr;</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. PREMIUM DOCTOR HERO: Luxury Navy & Gold Centered Spotlight -->
      <section *ngIf="theme === 'PremiumDoctor'" class="hero-pd text-white py-5">
        <div class="container py-lg-5 text-center">
          <div class="pd-gold-eyebrow mb-3">{{ site.config.tagline || 'DISTINGUISHED MEDICAL CARE' }}</div>
          <h1 class="display-3 fw-bold mb-3 mx-auto" style="max-width: 820px;">{{ site.config.heroTitle || site.config.websiteName }}</h1>
          <p class="lead text-white-50 mx-auto mb-5" style="max-width: 680px;">{{ site.config.heroSubtitle }}</p>
          <div class="d-flex justify-content-center flex-wrap gap-3 mb-5">
            <a routerLink="/book-appointment" class="btn pd-gold-cta btn-lg px-5 py-3">{{ site.config.heroPrimaryCtaText || 'Reserve Consultation' }}</a>
            <a routerLink="/doctors" class="btn btn-outline-light btn-lg px-4 py-3">{{ site.config.heroSecondaryCtaText || 'Our Specialists' }}</a>
          </div>
          <div *ngIf="site.doctors.length" class="pd-featured-strip mx-auto p-3 rounded d-inline-flex align-items-center gap-3 text-start">
            <div class="pd-avatar">{{ site.doctors[0].fullName.charAt(4) || 'D' }}</div>
            <div>
              <div class="small text-warning text-uppercase">Lead Specialist</div>
              <div class="fw-bold">{{ site.doctors[0].fullName }} · {{ site.doctors[0].specialization }}</div>
            </div>
            <a [routerLink]="['/doctors', site.doctors[0].id]" class="btn btn-sm btn-outline-warning ms-3">Profile</a>
          </div>
        </div>
      </section>

      <!-- 3. HEALTHCARE CLINIC HERO: Friendly Soft Mint + Warm Family Card -->
      <section *ngIf="theme === 'HealthcareClinic'" class="hero-hc py-5">
        <div class="container py-lg-4">
          <div class="row align-items-center g-4">
            <div class="col-lg-6">
              <span class="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill mb-3 fw-semibold">{{ site.config.tagline || 'Caring for Every Family' }}</span>
              <h1 class="display-5 fw-bold text-dark mb-3">{{ site.config.heroTitle || site.config.websiteName }}</h1>
              <p class="text-muted fs-5 mb-4">{{ site.config.heroSubtitle }}</p>
              <div class="d-flex flex-wrap gap-3">
                <a routerLink="/book-appointment" class="btn btn-success btn-lg rounded-pill px-4">{{ site.config.heroPrimaryCtaText || 'Book a Visit' }}</a>
                <a routerLink="/contact" class="btn btn-outline-success btn-lg rounded-pill px-4">Call Us Today</a>
              </div>
            </div>
            <div class="col-lg-6">
              <div class="bg-white p-4 p-md-5 shadow-sm border border-success border-opacity-25" style="border-radius: 28px;">
                <h5 class="fw-bold text-success mb-3">Why Families Trust Us</h5>
                <div class="row g-3">
                  <div class="col-6" *ngFor="let st of stats.slice(0,4)">
                    <div class="p-3 rounded-4" style="background: #ecfdf5;">
                      <div class="fs-4 fw-bold text-success">{{ st.value }}</div>
                      <div class="small text-muted">{{ st.label }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. CORPORATE HOSPITAL HERO: Institutional Full-Width Banner + Department Quick Bar -->
      <section *ngIf="theme === 'CorporateHospital'" class="hero-ch text-white">
        <div class="container py-5">
          <div class="row py-lg-4 align-items-center">
            <div class="col-lg-8">
              <div class="text-uppercase small text-info fw-bold mb-2">{{ site.config.experienceYearsText || 'MULTI-SPECIALTY HOSPITAL NETWORK' }}</div>
              <h1 class="display-4 fw-bold mb-3">{{ site.config.heroTitle || site.config.websiteName }}</h1>
              <p class="lead text-white-50 mb-4">{{ site.config.heroSubtitle }}</p>
              <div class="d-flex flex-wrap gap-3">
                <a routerLink="/book-appointment" class="btn btn-primary btn-lg px-4 fw-semibold">{{ site.config.heroPrimaryCtaText || 'Schedule Appointment' }}</a>
                <a routerLink="/departments" class="btn btn-outline-light btn-lg px-4">Explore Departments</a>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-white text-dark border-top border-bottom py-3" *ngIf="site.departments.length">
          <div class="container d-flex align-items-center gap-3 flex-wrap small">
            <strong class="text-uppercase text-muted">Centers of Excellence:</strong>
            <a *ngFor="let d of site.departments.slice(0,6)" routerLink="/departments" class="badge bg-light text-dark border text-decoration-none px-3 py-2">{{ d.name }} ({{ d.doctorCount }})</a>
          </div>
        </div>
      </section>

      <!-- ==================== STATS STRIP ==================== -->
      <section class="py-4 bg-white border-bottom" *ngIf="stats.length && theme !== 'HealthcareClinic'">
        <div class="container">
          <div class="row g-3 text-center">
            <div class="col-6 col-md-3" *ngFor="let st of stats">
              <div class="fs-3 fw-bold text-brand">{{ st.value }}</div>
              <div class="small text-muted">{{ st.label }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== ABOUT PREVIEW ==================== -->
      <section class="section-pad bg-white" *ngIf="site.config.aboutContent">
        <div class="container">
          <div class="row align-items-center g-4">
            <div class="col-lg-7">
              <div class="small text-uppercase fw-bold text-brand mb-2">About Us</div>
              <h2 class="fw-bold mb-3">{{ site.config.aboutTitle || ('About ' + site.config.websiteName) }}</h2>
              <p class="text-muted mb-4">{{ site.config.aboutContent }}</p>
              <a routerLink="/about" class="btn btn-outline-brand btn-sm px-4">Learn More About Us &rarr;</a>
            </div>
            <div class="col-lg-5" *ngIf="site.config.mission || site.config.vision">
              <div class="card-themed p-4">
                <div *ngIf="site.config.mission" class="mb-3">
                  <h6 class="fw-bold text-brand mb-1">Our Mission</h6>
                  <p class="small text-muted mb-0">{{ site.config.mission }}</p>
                </div>
                <div *ngIf="site.config.vision">
                  <h6 class="fw-bold text-brand mb-1">Our Vision</h6>
                  <p class="small text-muted mb-0">{{ site.config.vision }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== SERVICES ==================== -->
      <section class="section-pad" *ngIf="site.services.length">
        <div class="container">
          <div class="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
            <div>
              <div class="small text-uppercase fw-bold text-brand">Clinical Care</div>
              <h2 class="fw-bold mb-0">Our Medical Services</h2>
            </div>
            <a routerLink="/services" class="btn btn-outline-brand btn-sm">View All Services</a>
          </div>
          <div class="row g-4">
            <div *ngFor="let s of site.services.slice(0,4)" class="col-md-6 col-lg-3">
              <div class="card-themed p-4 h-100">
                <div class="fw-bold fs-6 text-brand mb-2">{{ s.title }}</div>
                <p class="small text-muted mb-0">{{ s.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== FEATURED DOCTORS ==================== -->
      <section class="section-pad bg-white" *ngIf="site.doctors.length">
        <div class="container">
          <div class="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
            <div>
              <div class="small text-uppercase fw-bold text-brand">Medical Specialists</div>
              <h2 class="fw-bold mb-0">Meet Our Doctors</h2>
            </div>
            <a routerLink="/doctors" class="btn btn-outline-brand btn-sm">All Doctors ({{ site.doctors.length }})</a>
          </div>
          <div class="row g-4">
            <div *ngFor="let d of site.doctors.slice(0,6)" class="col-md-6 col-lg-4">
              <div class="card-themed p-4 h-100 d-flex flex-column">
                <div class="d-flex align-items-center gap-3 mb-3">
                  <img *ngIf="d.profileImageUrl" [src]="d.profileImageUrl" class="rounded-circle" width="58" height="58" style="object-fit:cover;" [alt]="d.fullName">
                  <div *ngIf="!d.profileImageUrl" class="rounded-circle bg-brand text-white d-flex align-items-center justify-content-center fw-bold" style="width:58px;height:58px;font-size:20px;">
                    {{ d.firstName?.charAt(0) || 'D' }}
                  </div>
                  <div>
                    <h5 class="fw-bold mb-0">{{ d.fullName }}</h5>
                    <div class="small text-brand fw-semibold">{{ d.specialization }}</div>
                  </div>
                </div>
                <div class="small text-muted mb-2">{{ d.qualification || 'Medical Specialist' }} · {{ d.experienceYears || 0 }} yrs experience</div>
                <div class="small text-muted mb-3 flex-grow-1">{{ d.description || 'Compassionate, evidence-based specialist consultation.' }}</div>
                <div class="d-flex justify-content-between align-items-center small py-2 border-top mb-3">
                  <span class="text-muted">{{ d.availableTimings }}</span>
                  <strong *ngIf="d.showConsultationFee && d.consultationFee != null" class="text-success">&#8377;{{ d.consultationFee }}</strong>
                </div>
                <div class="d-flex gap-2">
                  <a [routerLink]="['/doctors', d.id]" class="btn btn-outline-secondary btn-sm flex-grow-1">Profile</a>
                  <a routerLink="/book-appointment" [queryParams]="{ doctorId: d.id }" class="btn btn-brand btn-sm flex-grow-1">Book Slot</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== WHY CHOOSE US ==================== -->
      <section class="section-pad" *ngIf="whyChooseUs.length">
        <div class="container">
          <div class="text-center mb-4">
            <div class="small text-uppercase fw-bold text-brand">Patient Promise</div>
            <h2 class="fw-bold">Why Choose {{ site.config.websiteName }}</h2>
          </div>
          <div class="row g-4">
            <div *ngFor="let item of whyChooseUs" class="col-md-6 col-lg-3">
              <div class="card-themed p-4 h-100">
                <h6 class="fw-bold mb-2">{{ item.title }}</h6>
                <p class="small text-muted mb-0">{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== TESTIMONIALS ==================== -->
      <section class="section-pad bg-white" *ngIf="site.testimonials.length">
        <div class="container">
          <div class="d-flex justify-content-between align-items-end mb-4">
            <div>
              <div class="small text-uppercase fw-bold text-brand">Patient Stories</div>
              <h2 class="fw-bold mb-0">What Our Patients Say</h2>
            </div>
            <a routerLink="/testimonials" class="btn btn-outline-brand btn-sm">All Reviews</a>
          </div>
          <div class="row g-4">
            <div *ngFor="let t of site.testimonials.slice(0,3)" class="col-md-4">
              <div class="card-themed p-4 h-100">
                <div class="text-warning mb-2">{{ '★★★★★'.slice(0, t.rating || 5) }}</div>
                <p class="small text-muted mb-3">"{{ t.quote }}"</p>
                <div class="fw-bold small">{{ t.patientName }}</div>
                <div class="text-muted" style="font-size: 12px;">{{ t.designation || 'Verified Patient' }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== FINAL CTA ==================== -->
      <section class="py-5">
        <div class="container">
          <div class="bg-brand text-white p-4 p-md-5 d-flex justify-content-between align-items-center flex-wrap gap-3" style="border-radius: var(--brand-radius);">
            <div>
              <h3 class="fw-bold mb-1">Need a Medical Consultation?</h3>
              <p class="mb-0 opacity-75">View live doctor slots and confirm your appointment online in seconds.</p>
            </div>
            <a routerLink="/book-appointment" class="btn btn-light btn-lg fw-bold px-4">Book Appointment Now</a>
          </div>
        </div>
      </section>
    </ng-container>
  `,
  styles: [`
    .hero-mm { background: linear-gradient(135deg, #0284c7 0%, #0369a1 60%, #0c4a6e 100%); }
    .hero-pd { background: linear-gradient(180deg, #0b162c 0%, #162447 100%); }
    .pd-gold-eyebrow { color: #d4af37; letter-spacing: 2.5px; font-size: 0.78rem; font-weight: 700; }
    .pd-gold-cta { background: #d4af37; color: #0b162c; font-weight: 700; border: none; border-radius: 4px; }
    .pd-featured-strip { background: rgba(255,255,255,0.08); border: 1px solid rgba(212,175,55,0.4); }
    .pd-avatar { width: 46px; height: 46px; border-radius: 50%; background: #d4af37; color: #0b162c; font-weight: 800; display: flex; align-items: center; justify-content: center; }
    .hero-hc { background: linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%); }
    .hero-ch { background: linear-gradient(135deg, #091a31 0%, #0f294a 100%); }
  `]
})
export class HomeComponent implements OnInit {
  site: PublicWebsitePayload | null = null;
  theme: ThemeId = 'ModernMedical';
  stats: { label: string; value: string }[] = [];
  whyChooseUs: { title: string; desc: string }[] = [];

  constructor(private tenant: TenantService, private seo: SeoService) {}

  ngOnInit(): void {
    this.tenant.theme$.subscribe((t) => (this.theme = t));
    this.tenant.website$.subscribe((s) => {
      this.site = s;
      if (s) {
        this.seo.applyWebsiteDefaults(s);
        this.stats = this.safeJson(s.config?.statsJson);
        this.whyChooseUs = this.safeJson(s.config?.whyChooseUsJson);
      }
    });
  }

  private safeJson(raw?: string): any[] {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
