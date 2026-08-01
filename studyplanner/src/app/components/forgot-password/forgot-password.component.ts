import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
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
          <span class="auth-subtitle">Reset Password</span>
        </div>

        <div class="auth-header-text">
          <h3>Reset Account Password</h3>
          <p>Enter your email and a new password to update your C# backend credentials.</p>
        </div>

        <form (ngSubmit)="onReset()">
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" class="form-control" [(ngModel)]="req.email" name="email" placeholder="student@planner.edu" required />
          </div>

          <div class="form-group">
            <label class="form-label">New Password</label>
            <input type="password" class="form-control" [(ngModel)]="req.newPassword" name="newPassword" placeholder="••••••••" required />
          </div>

          <button type="submit" class="btn btn-primary btn-block btn-lg" [disabled]="loading">
            <span>{{ loading ? 'Resetting...' : 'Reset Password' }}</span>
          </button>
        </form>

        <div class="auth-footer">
          <span>Remembered your password?</span>
          <a routerLink="/login" class="login-link">Back to Sign In</a>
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
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  req = { email: '', newPassword: '' };
  loading = false;

  onReset() {
    if (!this.req.email || !this.req.newPassword) return;
    this.loading = true;

    this.authService.forgotPassword(this.req).subscribe({
      next: () => {
        this.loading = false;
        alert('Password successfully reset! Please sign in.');
        this.router.navigate(['/login']);
      }
    });
  }
}
