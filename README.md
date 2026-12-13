# DoctorClinicWebsite — Standalone Multi-Tenant Public Clinic Website

Separate, independently buildable Angular application serving public hospital/clinic websites with 4 complete themes (`ModernMedical`, `PremiumDoctor`, `HealthcareClinic`, `CorporateHospital`) integrated directly with `DocAppointWebApi`.

## Quick Start

1. Ensure `DocAppointWebApi` is running at `http://localhost:5000`:
   ```powershell
   cd D:\WebCode\DocAppointWebApi
   dotnet run
   ```
2. Start `DoctorClinicWebsite` on port `4200` (mapped to the test tenant registered in Master DB as `localhost:4200`):
   ```powershell
   cd D:\WebCode\DoctorClinicWebsite
   $env:PATH = "C:\Program Files\nodejs;" + $env:PATH
   npm start
   ```
   Open `http://localhost:4200`.

3. To run the existing Hospital SaaS Admin App alongside it on port `4300`:
   ```powershell
   cd D:\WebCode\DocAppoint
   $env:PATH = "C:\Program Files\nodejs;" + $env:PATH
   npx ng serve --port 4300
   ```

## Switching Themes Live
1. Log in to the Hospital SaaS Admin App (`http://localhost:4300/auth/login`).
2. Open **Website CMS** (`/apps/website`).
3. Choose any of the 4 themes (`ModernMedical`, `PremiumDoctor`, `HealthcareClinic`, `CorporateHospital`) and click **Save Website Settings**.
4. Refresh `http://localhost:4200` — the published theme and content appear immediately.
