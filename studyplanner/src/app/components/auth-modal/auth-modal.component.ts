import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <!-- Modal Tabs -->
        <div class="auth-tabs">
          <button class="auth-tab" [class.active]="tab === 'login'" (click)="tab = 'login'">Sign In</button>
          <button class="auth-tab" [class.active]="tab === 'register'" (click)="tab = 'register'">Register</button>
          <button class="auth-tab" [class.active]="tab === 'forgot'" (click)="tab = 'forgot'">Reset Pass</button>
          <button class="close-btn" (click)="close.emit()">&times;</button>
        </div>

        <!-- Login Form (Connects to LoginApi /login) -->
        <div *ngIf="tab === 'login'" class="auth-body">
          <h3>Welcome to StudyPlanner</h3>
          <p class="auth-sub">Enter your credentials to access your task dashboard.</p>

          <form (ngSubmit)="onLogin()">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-control" [(ngModel)]="loginData.email" name="email" placeholder="student@planner.edu" required />
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" [(ngModel)]="loginData.password" name="password" placeholder="••••••••" required />
            </div>

            <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
              <span>{{ loading ? 'Signing in...' : 'Sign In Session' }}</span>
            </button>
          </form>
        </div>

        <!-- Register Form (Connects to LoginApi /register) -->
        <div *ngIf="tab === 'register'" class="auth-body">
          <h3>Create Student Account</h3>
          <p class="auth-sub">Register your account with C# .NET Authentication backend.</p>

          <form (ngSubmit)="onRegister()">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-control" [(ngModel)]="regData.name" name="name" placeholder="John Doe" required />
            </div>

            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-control" [(ngModel)]="regData.email" name="email" placeholder="student@planner.edu" required />
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" [(ngModel)]="regData.password" name="password" placeholder="••••••••" required />
            </div>

            <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
              <span>{{ loading ? 'Creating account...' : 'Complete Registration' }}</span>
            </button>
          </form>
        </div>

        <!-- Forgot Password Form (Connects to LoginApi /forgot-password) -->
        <div *ngIf="tab === 'forgot'" class="auth-body">
          <h3>Reset Password</h3>
          <p class="auth-sub">Enter your email and a new password to reset.</p>

          <form (ngSubmit)="onForgotPassword()">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-control" [(ngModel)]="forgotData.email" name="email" placeholder="student@planner.edu" required />
            </div>

            <div class="form-group">
              <label class="form-label">New Password</label>
              <input type="password" class="form-control" [(ngModel)]="forgotData.newPassword" name="newPassword" placeholder="••••••••" required />
            </div>

            <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
              <span>{{ loading ? 'Resetting...' : 'Reset Password' }}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-tabs {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--border-glass);
      padding-bottom: 12px;
    }
    .auth-tab {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 0.95rem;
      font-weight: 500;
      padding: 6px 12px;
      cursor: pointer;
    }
    .auth-tab.active {
      color: var(--accent-violet);
      font-weight: 700;
      border-bottom: 2px solid var(--accent-violet);
    }
    .close-btn {
      margin-left: auto;
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 1.6rem;
      cursor: pointer;
    }
    .auth-body h3 { color: #fff; font-size: 1.5rem; margin-bottom: 4px; }
    .auth-sub { color: var(--text-muted); font-size: 0.88rem; margin-bottom: 20px; }
    .btn-block { width: 100%; margin-top: 10px; }
  `]
})
export class AuthModalComponent {
  @Output() close = new EventEmitter<void>();

  public authService = inject(AuthService);

  tab: 'login' | 'register' | 'forgot' = 'login';
  loading = false;

  loginData = { email: '', password: '' };
  regData = { name: '', email: '', password: '' };
  forgotData = { email: '', newPassword: '' };

  onLogin() {
    if (!this.loginData.email || !this.loginData.password) return;
    this.loading = true;
    this.authService.login(this.loginData).subscribe({
      next: () => {
        this.loading = false;
        this.close.emit();
      },
      error: () => {
        this.loading = false;
        this.close.emit();
      }
    });
  }

  onRegister() {
    if (!this.regData.email || !this.regData.password) return;
    this.loading = true;
    this.authService.register(this.regData).subscribe({
      next: () => {
        this.loading = false;
        alert('Registration successful! You are now logged in.');
        this.close.emit();
      },
      error: () => {
        this.loading = false;
        this.close.emit();
      }
    });
  }

  onForgotPassword() {
    if (!this.forgotData.email || !this.forgotData.newPassword) return;
    this.loading = true;
    this.authService.forgotPassword(this.forgotData).subscribe({
      next: () => {
        this.loading = false;
        alert('Password reset successful. Please sign in with your new password.');
        this.tab = 'login';
      }
    });
  }
}
