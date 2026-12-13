import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';
import { authGuard, doctorGuard, patientGuard, tenantReadyGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'website-unavailable',
    loadComponent: () => import('./features/legal/legal-and-error-pages.component').then((m) => m.WebsiteUnavailableComponent)
  },
  // Protected Patient Portal
  {
    path: 'patient/dashboard',
    canActivate: [tenantReadyGuard, patientGuard],
    loadComponent: () => import('./features/patient-dashboard/patient-portal.component').then((m) => m.PatientPortalComponent)
  },
  // Protected Doctor Portal
  {
    path: 'doctor/dashboard',
    canActivate: [tenantReadyGuard, doctorGuard],
    loadComponent: () => import('./features/doctor-dashboard/doctor-portal.component').then((m) => m.DoctorPortalComponent)
  },
  // Public Website Shell (dynamically loads ModernMedical / PremiumDoctor / HealthcareClinic / CorporateHospital)
  {
    path: '',
    component: PublicLayoutComponent,
    canActivate: [tenantReadyGuard],
    children: [
      { path: '', loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent) },
      { path: 'about', loadComponent: () => import('./features/about/about.component').then((m) => m.AboutComponent) },
      { path: 'doctors', loadComponent: () => import('./features/doctors/doctors.component').then((m) => m.DoctorsComponent) },
      { path: 'doctors/:id', loadComponent: () => import('./features/doctor-details/doctor-details.component').then((m) => m.DoctorDetailsComponent) },
      { path: 'services', loadComponent: () => import('./features/services/services.component').then((m) => m.ServicesComponent) },
      { path: 'departments', loadComponent: () => import('./features/departments/departments.component').then((m) => m.DepartmentsComponent) },
      { path: 'book-appointment', loadComponent: () => import('./features/appointment-booking/appointment-booking.component').then((m) => m.AppointmentBookingComponent) },
      { path: 'gallery', loadComponent: () => import('./features/gallery/gallery.component').then((m) => m.GalleryComponent) },
      { path: 'testimonials', loadComponent: () => import('./features/testimonials/testimonials.component').then((m) => m.TestimonialsComponent) },
      { path: 'contact', loadComponent: () => import('./features/contact/contact.component').then((m) => m.ContactComponent) },
      { path: 'login', loadComponent: () => import('./features/auth/auth-pages.component').then((m) => m.LoginPageComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/auth-pages.component').then((m) => m.RegisterPageComponent) },
      { path: 'forgot-password', loadComponent: () => import('./features/auth/auth-pages.component').then((m) => m.ForgotPasswordPageComponent) },
      { path: 'reset-password', loadComponent: () => import('./features/auth/auth-pages.component').then((m) => m.ResetPasswordPageComponent) },
      { path: 'change-password', canActivate: [authGuard], loadComponent: () => import('./features/auth/auth-pages.component').then((m) => m.ChangePasswordPageComponent) },
      { path: 'privacy-policy', loadComponent: () => import('./features/legal/legal-and-error-pages.component').then((m) => m.PrivacyPolicyComponent) },
      { path: 'terms', loadComponent: () => import('./features/legal/legal-and-error-pages.component').then((m) => m.TermsComponent) },
      { path: '**', loadComponent: () => import('./features/legal/legal-and-error-pages.component').then((m) => m.NotFoundComponent) }
    ]
  }
];
