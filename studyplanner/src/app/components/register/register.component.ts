import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-page-container">
      <div class="auth-card glass-panel">
        <div class="auth-brand">
          <div class="brand-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              <path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <h2>StudyPlanner</h2>
          <span class="auth-subtitle">Create Account</span>
        </div>

        <div class="auth-header-text">
          <h3>Join StudyPlanner Today</h3>
          <p>Register your account with C# .NET Authentication backend.</p>
        </div>

        <form (ngSubmit)="onRegister()">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-control" [(ngModel)]="userData.name" name="name" placeholder="John Scholar" required />
          </div>

          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" class="form-control" [(ngModel)]="userData.email" name="email" placeholder="student@planner.edu" required />
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" [(ngModel)]="userData.password" name="password" placeholder="••••••••" required />
          </div>

          <div class="form-group">
            <label class="form-label">Phone Number (Optional)</label>
            <input type="text" class="form-control" [(ngModel)]="userData.phoneNumber" name="phone" placeholder="+1 (555) 019-2831" />
          </div>

          <button type="submit" class="btn btn-primary btn-block btn-lg" [disabled]="loading">
            <span>{{ loading ? 'Creating Account...' : 'Complete Registration' }}</span>
          </button>
        </form>

        <div class="auth-footer">
          <span>Already have an account?</span>
          <a routerLink="/login" class="login-link">Sign In</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(at 50% 20%, rgba(99, 102, 241, 0.2) 0px, transparent 60%),
                  radial-gradient(at 80% 80%, rgba(217, 70, 239, 0.15) 0px, transparent 60%);
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      padding: 36px;
      background: rgba(18, 26, 47, 0.85);
      border: 1px solid rgba(139, 92, 246, 0.25);
    }
    .auth-brand {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-bottom: 20px;
    }
    .brand-icon {
      width: 52px;
      height: 52px;
      border-radius: 16px;
      background: var(--gradient-primary);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 10px;
      box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
    }
    .auth-brand h2 { font-size: 1.6rem; color: #fff; }
    .auth-subtitle { font-size: 0.75rem; color: var(--accent-cyan); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }

    .auth-header-text { margin-bottom: 24px; text-align: center; }
    .auth-header-text h3 { font-size: 1.25rem; color: #fff; margin-bottom: 4px; }
    .auth-header-text p { font-size: 0.85rem; color: var(--text-muted); }

    .btn-block { width: 100%; }
    .btn-lg { padding: 12px; font-size: 1rem; }

    .auth-footer {
      margin-top: 24px;
      text-align: center;
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    .login-link {
      color: var(--accent-violet);
      font-weight: 600;
      text-decoration: none;
      margin-left: 6px;
    }
    .login-link:hover { text-decoration: underline; }
  `]
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  userData: User = {
    name: '',
    email: '',
    password: '',
    phoneNumber: ''
  };

  loading = false;

  onRegister() {
    if (!this.userData.email || !this.userData.password) return;
    this.loading = true;

    this.authService.register(this.userData).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      }
    });
  }
}
