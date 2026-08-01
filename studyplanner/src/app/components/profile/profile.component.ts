import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UpdateUserInfoRequest, ChangePasswordRequest } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-wrapper">
      <!-- Profile Header Banner -->
      <div class="profile-banner glass-panel">
        <div class="user-avatar-large">
          {{ getUserInitials() }}
        </div>
        <div class="banner-info" *ngIf="authService.currentUser() as user">
          <h2>{{ user.name }}</h2>
          <p class="user-email">{{ user.email }}</p>
          <div class="badges-row">
            <span class="badge badge-violet">C# .NET Authenticated</span>
            <span class="badge badge-emerald">Pro Student</span>
            <span class="badge badge-cyan">5-Day Streak</span>
          </div>
        </div>
      </div>

      <div class="profile-sections-grid">
        <!-- Personal Information Form (Updates via LoginApi /update-user) -->
        <div class="section-card glass-panel">
          <div class="card-title-row">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <h3>Personal Profile Details</h3>
          </div>

          <form (ngSubmit)="saveUserInfo()" #infoForm="ngForm">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-control" name="name" [(ngModel)]="userInfo.newName" placeholder="Your full name" required />
            </div>

            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-control" name="email" [(ngModel)]="userInfo.newEmail" placeholder="student@university.edu" required />
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input type="text" class="form-control" name="phone" [(ngModel)]="userInfo.newPhoneNumber" placeholder="+1 (555) 000-0000" />
            </div>

            <div class="form-group">
              <label class="form-label">Date of Birth</label>
              <input type="date" class="form-control" name="dob" [(ngModel)]="userInfo.newDateOfBirth" />
            </div>

            <div class="form-group">
              <label class="form-label">Address / Residence</label>
              <input type="text" class="form-control" name="address" [(ngModel)]="userInfo.newAddress" placeholder="Campus Hall or Home Address" />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" [disabled]="infoLoading">
                <span>{{ infoLoading ? 'Saving...' : 'Save Profile Changes' }}</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Security & Password (Updates via LoginApi /change-password) -->
        <div class="section-card glass-panel">
          <div class="card-title-row">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <h3>Security & Password</h3>
          </div>

          <form (ngSubmit)="changePassword()" #passForm="ngForm">
            <div class="form-group">
              <label class="form-label">Current Password</label>
              <input type="password" class="form-control" name="currentPass" [(ngModel)]="passReq.currentPassword" placeholder="Enter current password" required />
            </div>

            <div class="form-group">
              <label class="form-label">New Password</label>
              <input type="password" class="form-control" name="newPass" [(ngModel)]="passReq.newPassword" placeholder="Enter new password" required />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-secondary" [disabled]="passLoading">
                <span>{{ passLoading ? 'Updating...' : 'Update Password' }}</span>
              </button>
            </div>
          </form>

          <div class="logout-box">
            <h4>Account Management</h4>
            <p>Sign out of your Study Planner session on this device.</p>
            <button class="btn btn-danger" (click)="logout()">
              Sign Out Session
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-wrapper {
      max-width: 1100px;
      margin: 30px auto;
      padding: 0 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .profile-banner {
      padding: 32px;
      display: flex;
      align-items: center;
      gap: 24px;
      background: linear-gradient(135deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.85) 100%);
    }
    .user-avatar-large {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--gradient-primary);
      color: #fff;
      font-size: 2rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
    }
    .banner-info h2 { font-size: 1.75rem; color: #fff; margin-bottom: 4px; }
    .user-email { color: var(--text-muted); font-size: 0.95rem; margin-bottom: 12px; }
    .badges-row { display: flex; gap: 8px; flex-wrap: wrap; }

    .profile-sections-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    @media (max-width: 800px) {
      .profile-sections-grid { grid-template-columns: 1fr; }
    }
    .section-card {
      padding: 28px;
    }
    .card-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--accent-violet);
      margin-bottom: 20px;
    }
    .card-title-row h3 { color: #fff; font-size: 1.2rem; }

    .form-actions { margin-top: 24px; }
    
    .logout-box {
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid var(--border-glass);
    }
    .logout-box h4 { color: #fff; font-size: 1rem; margin-bottom: 4px; }
    .logout-box p { color: var(--text-muted); font-size: 0.85rem; margin-bottom: 14px; }
  `]
})
export class ProfileComponent {
  public authService = inject(AuthService);

  userInfo: UpdateUserInfoRequest = {
    email: '',
    newName: '',
    newEmail: '',
    newPhoneNumber: '',
    newDateOfBirth: '',
    newAddress: ''
  };

  passReq: ChangePasswordRequest = {
    email: '',
    currentPassword: '',
    newPassword: ''
  };

  infoLoading = false;
  passLoading = false;

  constructor() {
    const user = this.authService.currentUser();
    if (user) {
      this.userInfo.newName = user.name || '';
      this.userInfo.newEmail = user.email || '';
      this.userInfo.email = user.email || '';
      this.userInfo.newPhoneNumber = user.phoneNumber || '';
      this.userInfo.newDateOfBirth = user.dateOfBirth || '';
      this.userInfo.newAddress = user.address || '';
      this.passReq.email = user.email || '';
    }
  }

  getUserInitials(): string {
    const user = this.authService.currentUser();
    if (!user || !user.name) return 'SP';
    return user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  saveUserInfo() {
    this.infoLoading = true;
    this.authService.updateUser(this.userInfo).subscribe(() => {
      this.infoLoading = false;
      alert('Profile information updated successfully!');
    });
  }

  changePassword() {
    this.passLoading = true;
    this.authService.changePassword(this.passReq).subscribe(() => {
      this.passLoading = false;
      alert('Password updated successfully!');
      this.passReq.currentPassword = '';
      this.passReq.newPassword = '';
    });
  }

  logout() {
    this.authService.logout();
    alert('You have been signed out.');
  }
}
