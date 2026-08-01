import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { TaskStats } from '../../models/task.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-wrapper">
      <!-- Welcome Hero Section -->
      <div class="hero-card glass-panel">
        <div class="hero-content">
          <div class="hero-badge">
            <span class="pulse-dot"></span>
            <span>Study Habit Tracking Engine</span>
          </div>
          <h1>Welcome back, {{ authService.currentUser()?.name || 'Scholar' }}! 👋</h1>
          <p>You have <strong>{{ currentStats.pendingTasks }} tasks</strong> remaining for this week. Keep up the high performance momentum!</p>
          
          <div class="hero-actions">
            <button class="btn btn-primary" (click)="openAddTask.emit()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Add New Task</span>
            </button>
            <button class="btn btn-secondary" (click)="navTab.emit('pomodoro')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Start Focus Timer</span>
            </button>
          </div>
        </div>

        <div class="hero-graphic">
          <div class="progress-ring">
            <div class="ring-value">{{ currentStats.completionRate }}%</div>
            <div class="ring-label">Completion</div>
          </div>
        </div>
      </div>

      <!-- Stat Cards Grid -->
      <div class="stats-grid">
        <div class="stat-card glass-panel">
          <div class="stat-icon icon-violet">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </div>
          <div class="stat-details">
            <span class="stat-title">Total Tasks</span>
            <span class="stat-value">{{ currentStats.totalTasks }}</span>
            <span class="stat-sub">Tracked in planner</span>
          </div>
        </div>

        <div class="stat-card glass-panel">
          <div class="stat-icon icon-emerald">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="stat-details">
            <span class="stat-title">Completed Tasks</span>
            <span class="stat-value">{{ currentStats.completedTasks }}</span>
            <span class="stat-sub">Finished successfully</span>
          </div>
        </div>

        <div class="stat-card glass-panel">
          <div class="stat-icon icon-cyan">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="stat-details">
            <span class="stat-title">Study Hours</span>
            <span class="stat-value">{{ currentStats.completedHours }} / {{ currentStats.totalHours }} hrs</span>
            <span class="stat-sub">Hours completed</span>
          </div>
        </div>

        <div class="stat-card glass-panel">
          <div class="stat-icon icon-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <div class="stat-details">
            <span class="stat-title">Study Streak</span>
            <span class="stat-value">5 Days 🔥</span>
            <span class="stat-sub">Consistency record</span>
          </div>
        </div>
      </div>

      <!-- Main Grid Section -->
      <div class="dashboard-main-grid">
        <!-- Upcoming Tasks Section -->
        <div class="tasks-summary-card glass-panel">
          <div class="card-header">
            <div>
              <h3>Recent Tasks</h3>
              <p class="subtitle">Quick management and completion toggle</p>
            </div>
            <button class="btn btn-secondary btn-sm" (click)="navTab.emit('tasks')">
              View All Tasks
            </button>
          </div>

          <div class="task-list">
            <div class="task-item-row" *ngFor="let task of taskService.tasks()" [class.completed]="task.isCompleted">
              <label class="checkbox-container">
                <input type="checkbox" [checked]="task.isCompleted" (change)="toggleTask(task.id!)" />
                <span class="checkmark"></span>
              </label>
              <div class="task-info">
                <div class="task-title-text">{{ task.title }}</div>
                <div class="task-desc-text">{{ task.description }}</div>
                <div class="task-tags">
                  <span class="badge badge-violet" *ngIf="task.scheduledDay">{{ task.scheduledDay }} at {{ task.scheduledTime || '09:00' }}</span>
                  <span class="badge badge-cyan">{{ task.hours }} hrs</span>
                  <span class="badge badge-amber" *ngIf="task.date">Due {{ task.date }}</span>
                </div>
              </div>
            </div>

            <div class="empty-state" *ngIf="taskService.tasks().length === 0">
              <p>No study tasks registered yet. Click "Add New Task" to create one!</p>
            </div>
          </div>
        </div>

        <!-- Right Side Widgets -->
        <div class="widgets-column">
          <!-- Pomodoro Widget -->
          <div class="widget-card glass-panel">
            <div class="widget-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Quick Focus Timer</span>
            </div>
            <div class="pomodoro-mini-display">
              <div class="timer-digits">25:00</div>
              <div class="timer-status">Ready to Study</div>
            </div>
            <button class="btn btn-primary btn-block" (click)="navTab.emit('pomodoro')">
              Open Focus Room
            </button>
          </div>

          <!-- Weekly Distribution Widget -->
          <div class="widget-card glass-panel">
            <div class="widget-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              <span>Weekly Workload</span>
            </div>
            <div class="day-bars">
              <div class="day-bar-col" *ngFor="let day of weekDays">
                <div class="bar-fill" [style.height.%]="getWorkloadPercent(day)"></div>
                <span class="day-label">{{ day.substring(0, 3) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-wrapper {
      max-width: 1300px;
      margin: 30px auto;
      padding: 0 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .hero-card {
      padding: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      background: linear-gradient(135deg, rgba(30, 27, 75, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%);
      border: 1px solid rgba(139, 92, 246, 0.25);
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px;
      background: rgba(139, 92, 246, 0.15);
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent-violet);
      margin-bottom: 12px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent-emerald);
      box-shadow: 0 0 10px var(--accent-emerald);
    }
    .hero-content h1 {
      font-size: 2rem;
      color: #fff;
      margin-bottom: 8px;
    }
    .hero-content p {
      color: var(--text-muted);
      font-size: 1rem;
      margin-bottom: 20px;
    }
    .hero-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .hero-graphic {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .progress-ring {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(15, 23, 42, 0.9) 60%, transparent 61%),
                  conic-gradient(var(--accent-violet) 0%, var(--accent-cyan) 80%, rgba(255, 255, 255, 0.1) 0%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 25px rgba(139, 92, 246, 0.3);
    }
    .ring-value {
      font-size: 1.5rem;
      font-weight: 800;
      color: #fff;
      font-family: 'Outfit', sans-serif;
    }
    .ring-label {
      font-size: 0.7rem;
      color: var(--text-muted);
      text-transform: uppercase;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 18px;
    }
    .stat-card {
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .icon-violet { background: rgba(139, 92, 246, 0.15); color: var(--accent-violet); }
    .icon-emerald { background: rgba(16, 185, 129, 0.15); color: var(--accent-emerald); }
    .icon-cyan { background: rgba(6, 182, 212, 0.15); color: var(--accent-cyan); }
    .icon-amber { background: rgba(245, 158, 11, 0.15); color: var(--accent-amber); }

    .stat-title { display: block; font-size: 0.8rem; color: var(--text-muted); font-weight: 500; }
    .stat-value { display: block; font-size: 1.35rem; font-weight: 700; color: #fff; font-family: 'Outfit', sans-serif; margin: 2px 0; }
    .stat-sub { display: block; font-size: 0.75rem; color: var(--text-dark); }

    .dashboard-main-grid {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 24px;
    }
    @media (max-width: 900px) {
      .dashboard-main-grid { grid-template-columns: 1fr; }
    }
    .tasks-summary-card {
      padding: 24px;
    }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .card-header h3 { font-size: 1.25rem; color: #fff; }
    .card-header .subtitle { font-size: 0.85rem; color: var(--text-muted); }
    
    .task-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .task-item-row {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 14px 16px;
      background: rgba(10, 15, 29, 0.5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      transition: var(--transition-fast);
    }
    .task-item-row:hover {
      background: rgba(28, 39, 68, 0.6);
      border-color: rgba(139, 92, 246, 0.3);
    }
    .task-item-row.completed {
      opacity: 0.6;
    }
    .task-item-row.completed .task-title-text {
      text-decoration: line-through;
    }
    .checkbox-container {
      position: relative;
      cursor: pointer;
      display: inline-block;
      width: 20px;
      height: 20px;
      margin-top: 2px;
    }
    .checkbox-container input { opacity: 0; width: 0; height: 0; }
    .checkmark {
      position: absolute;
      top: 0; left: 0;
      height: 20px; width: 20px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--border-glass);
      border-radius: 4px;
    }
    .checkbox-container input:checked ~ .checkmark {
      background: var(--accent-emerald);
      border-color: var(--accent-emerald);
    }
    .checkbox-container input:checked ~ .checkmark:after {
      content: "";
      position: absolute;
      left: 6px; top: 2px;
      width: 5px; height: 10px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }

    .task-info { flex: 1; }
    .task-title-text { font-size: 0.95rem; font-weight: 600; color: #fff; margin-bottom: 4px; }
    .task-desc-text { font-size: 0.82rem; color: var(--text-muted); margin-bottom: 8px; }
    .task-tags { display: flex; gap: 8px; flex-wrap: wrap; }

    .widgets-column {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .widget-card { padding: 20px; }
    .widget-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1rem;
      font-weight: 600;
      color: #fff;
      margin-bottom: 16px;
    }
    .pomodoro-mini-display {
      text-align: center;
      background: rgba(10, 15, 29, 0.6);
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 14px;
    }
    .timer-digits { font-size: 2.2rem; font-weight: 800; font-family: 'Outfit', sans-serif; color: var(--accent-cyan); }
    .timer-status { font-size: 0.8rem; color: var(--text-muted); }
    .btn-block { width: 100%; }

    .day-bars {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      height: 120px;
      padding-top: 10px;
    }
    .day-bar-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      flex: 1;
      height: 100%;
      justify-content: flex-end;
    }
    .bar-fill {
      width: 14px;
      background: var(--gradient-primary);
      border-radius: 4px 4px 0 0;
      min-height: 8px;
      transition: height 0.5s ease;
    }
    .day-label { font-size: 0.7rem; color: var(--text-muted); }
  `]
})
export class DashboardComponent {
  public taskService = inject(TaskService);
  public authService = inject(AuthService);

  @Output() openAddTask = new EventEmitter<void>();
  @Output() navTab = new EventEmitter<string>();

  weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  get currentStats(): TaskStats {
    return this.taskService.stats();
  }

  toggleTask(id: number) {
    if (id) {
      this.taskService.toggleComplete(id).subscribe();
    }
  }

  getWorkloadPercent(day: string): number {
    const tasksForDay = this.taskService.tasks().filter(t => t.scheduledDay === day);
    const count = tasksForDay.length;
    return Math.min(100, Math.max(15, count * 30));
  }
}
