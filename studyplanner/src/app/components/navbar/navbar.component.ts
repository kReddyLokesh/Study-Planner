import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="navbar-header">
      <div class="navbar-container">
        <!-- Logo -->
        <div class="navbar-brand" routerLink="/dashboard">
          <div class="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              <path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-title">StudyPlanner</span>
            <span class="brand-subtitle">C# .NET & Angular</span>
          </div>
        </div>

        <!-- Navigation Links -->
        <nav class="nav-links" *ngIf="authService.isLoggedIn()">
          <a class="nav-item" routerLink="/dashboard" routerLinkActive="active">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            <span>Dashboard</span>
          </a>

          <a class="nav-item" routerLink="/tasks" routerLinkActive="active">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span>Tasks</span>
            <span class="badge badge-violet" *ngIf="taskService.stats().pendingTasks > 0">
              {{ taskService.stats().pendingTasks }}
            </span>
          </a>

          <a class="nav-item" routerLink="/schedule" routerLinkActive="active">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>Timetable</span>
          </a>

          <a class="nav-item" routerLink="/pomodoro" routerLinkActive="active">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>Focus Timer</span>
          </a>
        </nav>

        <!-- User Controls -->
        <div class="navbar-actions">
          <button class="btn btn-primary" *ngIf="authService.isLoggedIn()" (click)="openAddTask.emit()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>New Task</span>
          </button>

          <!-- User Profile Dropdown / Trigger -->
          <div class="user-pill" *ngIf="authService.isLoggedIn()" routerLink="/profile">
            <div class="avatar">
              {{ getUserInitials() }}
            </div>
            <div class="user-meta" *ngIf="authService.currentUser() as user">
              <span class="user-name">{{ user.name }}</span>
              <span class="user-status">Online</span>
            </div>
          </div>

          <a class="btn btn-primary" *ngIf="!authService.isLoggedIn()" routerLink="/login">
            Sign In
          </a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(10, 15, 29, 0.85);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border-glass);
      padding: 12px 24px;
    }
    .navbar-container {
      max-width: 1300px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      text-decoration: none;
    }
    .brand-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
    }
    .brand-title {
      display: block;
      font-size: 1.25rem;
      font-weight: 700;
      color: #fff;
      font-family: 'Outfit', sans-serif;
    }
    .brand-subtitle {
      display: block;
      font-size: 0.7rem;
      color: var(--accent-cyan);
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(18, 26, 47, 0.6);
      padding: 4px;
      border-radius: 12px;
      border: 1px solid var(--border-glass);
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: transparent;
      border: none;
      border-radius: 8px;
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      transition: var(--transition-fast);
    }
    .nav-item:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.05);
    }
    .nav-item.active {
      background: var(--gradient-primary);
      color: #fff;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }
    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .user-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 14px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-glass);
      border-radius: 30px;
      cursor: pointer;
      text-decoration: none;
      transition: var(--transition-fast);
    }
    .user-pill:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: var(--accent-violet);
    }
    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--gradient-cyan);
      color: #fff;
      font-weight: 700;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .user-name {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .user-status {
      display: block;
      font-size: 0.7rem;
      color: var(--accent-emerald);
    }
  `]
})
export class NavbarComponent {
  public authService = inject(AuthService);
  public taskService = inject(TaskService);
  private router = inject(Router);

  @Output() openAddTask = new EventEmitter<void>();

  getUserInitials(): string {
    const user = this.authService.currentUser();
    if (!user || !user.name) return 'SP';
    return user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }
}
