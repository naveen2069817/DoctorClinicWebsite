import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/authentication/auth.service';
import { TenantService } from '../../core/tenant/tenant.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container section-pad">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="card-themed p-4 p-md-5">
            <h3 class="fw-bold mb-1 text-center">Portal Sign In</h3>
            <p class="small text-muted text-center mb-4">
              Patients, Doctors, Receptionists &amp; Clinic Admins of <strong>{{ hospitalName }}</strong>
            </p>

            <div *ngIf="error" class="alert alert-danger py-2 small">{{ error }}</div>
            <div *ngIf="handoffMessage" class="alert alert-info py-2 small">{{ handoffMessage }}</div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="mb-3">
                <label class="form-label small fw-semibold">Email or Mobile Number *</label>
                <input class="form-control" formControlName="emailOrPhone" placeholder="Enter your email or phone">
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Password *</label>
                <input type="password" class="form-control" formControlName="password" placeholder="Enter password">
              </div>
              <div class="d-flex justify-content-between small mb-3">
                <a routerLink="/forgot-password" class="text-decoration-none">Forgot password?</a>
                <a routerLink="/register" class="text-decoration-none fw-semibold">New Patient? Register</a>
              </div>
              <button type="submit" class="btn btn-brand w-100 py-2" [disabled]="loading || form.invalid">
                {{ loading ? 'Authenticating...' : 'Sign In' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginPageComponent implements OnInit {
  form: FormGroup;
  loading = false;
  error = '';
  handoffMessage = '';
  returnUrl = '';

  get hospitalName(): string {
    return this.tenant.getWebsiteSnapshot()?.config?.websiteName || 'this clinic';
  }

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private tenant: TenantService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      emailOrPhone: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '';
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';

    const { emailOrPhone, password } = this.form.value;
    this.auth.login(emailOrPhone, password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.mustChangePassword) {
          this.router.navigate(['/change-password']);
          return;
        }
        if (this.returnUrl) {
          this.router.navigateByUrl(this.returnUrl);
          return;
        }

        // Role-aware redirect: Doctor -> Doctor Portal, Patient -> Patient Portal, Clinic Admin/Staff -> Admin Handoff
        if (this.auth.isDoctor() && !this.auth.hasRole('Client Admin')) {
          this.router.navigate(['/doctor/dashboard']);
        } else if (this.auth.isAdminOrStaff()) {
          this.initiateSecureAdminRedirect();
        } else {
          this.router.navigate(['/patient/dashboard']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Invalid login credentials for this clinic.';
      }
    });
  }

  private initiateSecureAdminRedirect(): void {
    this.handoffMessage = 'Authenticated as Clinic Staff/Admin. Generating secure single-use handoff to the Hospital SaaS Admin Portal...';
    this.auth.createAdminHandoffCode().subscribe({
      next: (handoff) => {
        // Passes only a 60-second single-use opaque code (NEVER an access token)
        const target = `${environment.adminAppUrl}/auth/login?handoff=${encodeURIComponent(handoff.code)}&tenant=${encodeURIComponent(handoff.tenantDomain || '')}`;
        window.location.href = target;
      },
      error: () => {
        this.router.navigate(['/doctor/dashboard']);
      }
    });
  }
}

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container section-pad">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="card-themed p-4 p-md-5">
            <h3 class="fw-bold mb-1 text-center">Patient Registration</h3>
            <p class="small text-muted text-center mb-4">Create your patient portal account to manage visits &amp; chat with doctors.</p>

            <div *ngIf="error" class="alert alert-danger py-2 small">{{ error }}</div>
            <div *ngIf="success" class="alert alert-success py-2 small">{{ success }}</div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3"><label class="form-label small fw-semibold">Full Name *</label><input class="form-control" formControlName="name"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">Email *</label><input type="email" class="form-control" formControlName="email"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">Phone *</label><input class="form-control" formControlName="phone"></div>
              <div class="row g-2 mb-3">
                <div class="col-6"><label class="form-label small fw-semibold">Password *</label><input type="password" class="form-control" formControlName="password" placeholder="Min 8 chars"></div>
                <div class="col-6"><label class="form-label small fw-semibold">Confirm *</label><input type="password" class="form-control" formControlName="confirmPassword"></div>
              </div>
              <button type="submit" class="btn btn-brand w-100 py-2" [disabled]="loading || form.invalid">
                {{ loading ? 'Creating Account...' : 'Create Patient Account' }}
              </button>
              <div class="text-center mt-3 small">
                Already registered? <a routerLink="/login" class="fw-semibold">Sign In</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterPageComponent {
  form: FormGroup;
  loading = false;
  error = '';
  success = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });
  }

  submit(): void {
    const val = this.form.value;
    if (val.password !== val.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.registerPatient(val).subscribe({
      next: (res) => {
        this.loading = false;
        this.success = res.message || 'Account created!';
        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Registration failed.';
      }
    });
  }
}

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container section-pad">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card-themed p-4 p-md-5">
            <h4 class="fw-bold mb-1">Forgot Password</h4>
            <p class="small text-muted mb-4">Enter your registered email to receive a password reset token.</p>
            <div *ngIf="message" class="alert alert-info small">{{ message }}</div>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3"><label class="form-label small fw-semibold">Email *</label><input type="email" class="form-control" formControlName="email"></div>
              <button type="submit" class="btn btn-brand w-100" [disabled]="loading || form.invalid">Send Reset Instructions</button>
            </form>
            <div class="mt-3 small d-flex justify-content-between">
              <a routerLink="/login">&larr; Back to Login</a>
              <a routerLink="/reset-password">Have a reset token?</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ForgotPasswordPageComponent {
  form: FormGroup;
  loading = false;
  message = '';
  constructor(private fb: FormBuilder, private auth: AuthService) {
    this.form = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  }
  submit(): void {
    this.loading = true;
    this.auth.forgotPassword(this.form.value.email).subscribe({
      next: (res) => {
        this.loading = false;
        this.message = res.message + (res.devResetToken ? ` [Dev Token: ${res.devResetToken}]` : '');
      },
      error: (err) => {
        this.loading = false;
        this.message = err?.error?.message || 'Request failed.';
      }
    });
  }
}

@Component({
  selector: 'app-reset-password-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container section-pad">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card-themed p-4 p-md-5">
            <h4 class="fw-bold mb-1">Reset Password</h4>
            <p class="small text-muted mb-4">Enter your email, reset token, and new password.</p>
            <div *ngIf="error" class="alert alert-danger small">{{ error }}</div>
            <div *ngIf="success" class="alert alert-success small">{{ success }}</div>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3"><label class="form-label small fw-semibold">Email *</label><input type="email" class="form-control" formControlName="email"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">Reset Token *</label><input class="form-control" formControlName="resetToken"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">New Password (min 8 chars) *</label><input type="password" class="form-control" formControlName="newPassword"></div>
              <button type="submit" class="btn btn-brand w-100" [disabled]="loading || form.invalid">Reset Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ResetPasswordPageComponent {
  form: FormGroup;
  loading = false;
  error = '';
  success = '';
  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      resetToken: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]]
    });
  }
  submit(): void {
    this.loading = true;
    this.error = '';
    const { email, resetToken, newPassword } = this.form.value;
    this.auth.resetPassword(email, resetToken, newPassword).subscribe({
      next: (res) => {
        this.loading = false;
        this.success = res.message;
        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Reset failed.';
      }
    });
  }
}

@Component({
  selector: 'app-change-password-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container section-pad">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card-themed p-4 p-md-5">
            <h4 class="fw-bold mb-1">Change Password</h4>
            <p class="small text-muted mb-4">Set a strong personal password for your account.</p>
            <div *ngIf="error" class="alert alert-danger small">{{ error }}</div>
            <div *ngIf="success" class="alert alert-success small">{{ success }}</div>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3"><label class="form-label small fw-semibold">Current Password *</label><input type="password" class="form-control" formControlName="currentPassword"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">New Password (min 8 chars) *</label><input type="password" class="form-control" formControlName="newPassword"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">Confirm Password *</label><input type="password" class="form-control" formControlName="confirmPassword"></div>
              <button type="submit" class="btn btn-brand w-100" [disabled]="loading || form.invalid">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ChangePasswordPageComponent {
  form: FormGroup;
  loading = false;
  error = '';
  success = '';
  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });
  }
  submit(): void {
    const { currentPassword, newPassword, confirmPassword } = this.form.value;
    if (newPassword !== confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.changePassword(currentPassword, newPassword).subscribe({
      next: (res) => {
        this.loading = false;
        this.success = res.message;
        const target = this.auth.isDoctor() ? '/doctor/dashboard' : '/patient/dashboard';
        setTimeout(() => this.router.navigate([target]), 1000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Password update failed.';
      }
    });
  }
}
