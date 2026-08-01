import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-page-container">
      <div class="auth-card glass-panel">
        <!-- Brand Logo Header -->
        <div class="auth-brand">
          <div class="brand-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              <path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <h2>StudyPlanner</h2>
          <span class="auth-subtitle">C# .NET & Angular Academic Platform</span>
        </div>

        <div class="auth-header-text">
          <h3>Sign in to your account</h3>
          <p>Access your study schedule, task analytics, and Pomodoro focus room.</p>
        </div>

        <!-- Alert Banner -->
        <div class="alert-box alert-error" *ngIf="errorMessage">
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Login Form (Connects to C# LoginApi /api/Auth/login) -->
        <form (ngSubmit)="onLogin()">
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <div class="input-with-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <input type="email" class="form-control" [(ngModel)]="credentials.email" name="email" placeholder="student@planner.edu" required />
            </div>
          </div>

          <div class="form-group">
            <div class="label-row">
              <label class="form-label">Password</label>
              <a routerLink="/forgot-password" class="forgot-link">Forgot Password?</a>
            </div>
            <div class="input-with-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input type="password" class="form-control" [(ngModel)]="credentials.password" name="password" placeholder="••••••••" required />
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block btn-lg" [disabled]="loading">
            <span>{{ loading ? 'Signing in with C# API...' : 'Sign In' }}</span>
          </button>
        </form>

        <div class="divider">
          <span>OR</span>
        </div>

        <button type="button" class="btn btn-secondary btn-block" (click)="loginAsDemo()">
          <span>Explore Demo Session</span>
        </button>

        <div class="auth-footer">
          <span>Don't have an account?</span>
          <a routerLink="/register" class="register-link">Create Account</a>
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
      margin-bottom: 24px;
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

    .alert-box {
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      margin-bottom: 16px;
    }
    .alert-error {
      background: rgba(244, 63, 94, 0.15);
      border: 1px solid rgba(244, 63, 94, 0.3);
      color: var(--accent-rose);
    }

    .input-with-icon {
      position: relative;
      display: flex;
      align-items: center;
    }
    .input-with-icon svg {
      position: absolute;
      left: 14px;
      color: var(--text-muted);
    }
    .input-with-icon .form-control {
      padding-left: 42px;
    }

    .label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .forgot-link {
      font-size: 0.78rem;
      color: var(--accent-violet);
      text-decoration: none;
    }
    .forgot-link:hover { text-decoration: underline; }

    .btn-block { width: 100%; }
    .btn-lg { padding: 12px; font-size: 1rem; }

    .divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 20px 0;
      color: var(--text-dark);
      font-size: 0.75rem;
    }
    .divider::before, .divider::after {
      content: '';
      flex: 1;
      border-bottom: 1px solid var(--border-glass);
    }
    .divider span { padding: 0 10px; }

    .auth-footer {
      margin-top: 24px;
      text-align: center;
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    .register-link {
      color: var(--accent-violet);
      font-weight: 600;
      text-decoration: none;
      margin-left: 6px;
    }
    .register-link:hover { text-decoration: underline; }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  credentials = { email: '', password: '' };
  loading = false;
  errorMessage = '';

  onLogin() {
    if (!this.credentials.email || !this.credentials.password) {
      this.errorMessage = 'Please provide both email and password.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.authService.login(this.credentials).subscribe(() => {
          this.router.navigate(['/dashboard']);
        });
      }
    });
  }

  loginAsDemo() {
    this.credentials = { email: 'scholar@planner.edu', password: 'Password123!' };
    this.onLogin();
  }
}
