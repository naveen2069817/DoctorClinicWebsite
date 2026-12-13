import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TenantService } from '../../core/tenant/tenant.service';
import { ModernMedicalShellComponent } from '../../themes/modern-medical/modern-medical-shell.component';
import { PremiumDoctorShellComponent } from '../../themes/premium-doctor/premium-doctor-shell.component';
import { HealthcareClinicShellComponent } from '../../themes/healthcare-clinic/healthcare-clinic-shell.component';
import { CorporateHospitalShellComponent } from '../../themes/corporate-hospital/corporate-hospital-shell.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ModernMedicalShellComponent,
    PremiumDoctorShellComponent,
    HealthcareClinicShellComponent,
    CorporateHospitalShellComponent
  ],
  template: `
    <ng-container *ngIf="tenant.website$ | async as site">
      <ng-container [ngSwitch]="tenant.theme$ | async">
        <app-premium-doctor-shell *ngSwitchCase="'PremiumDoctor'" [site]="site">
          <router-outlet></router-outlet>
        </app-premium-doctor-shell>

        <app-healthcare-clinic-shell *ngSwitchCase="'HealthcareClinic'" [site]="site">
          <router-outlet></router-outlet>
        </app-healthcare-clinic-shell>

        <app-corporate-hospital-shell *ngSwitchCase="'CorporateHospital'" [site]="site">
          <router-outlet></router-outlet>
        </app-corporate-hospital-shell>

        <app-modern-medical-shell *ngSwitchDefault [site]="site">
          <router-outlet></router-outlet>
        </app-modern-medical-shell>
      </ng-container>
    </ng-container>
  `
})
export class PublicLayoutComponent {
  constructor(public tenant: TenantService) {}
}
