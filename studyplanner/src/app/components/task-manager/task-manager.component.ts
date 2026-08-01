import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { TaskModel } from '../../models/task.model';

@Component({
  selector: 'app-task-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="task-manager-wrapper">
      <!-- Top Header & Search Control -->
      <div class="manager-header glass-panel">
        <div>
          <h2>Task Management</h2>
          <p class="subtitle">Organize study goals, track estimated hours, and update progress</p>
        </div>

        <button class="btn btn-primary" (click)="openAddTask.emit()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>Create Task</span>
        </button>
      </div>

      <!-- Controls & Filter Bar -->
      <div class="controls-bar glass-panel">
        <div class="search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search tasks by title or subject..." [(ngModel)]="searchQuery" />
        </div>

        <div class="filter-tabs">
          <button class="filter-btn" [class.active]="filterStatus === 'all'" (click)="filterStatus = 'all'">
            All ({{ taskService.tasks().length }})
          </button>
          <button class="filter-btn" [class.active]="filterStatus === 'pending'" (click)="filterStatus = 'pending'">
            Active ({{ taskService.stats().pendingTasks }})
          </button>
          <button class="filter-btn" [class.active]="filterStatus === 'completed'" (click)="filterStatus = 'completed'">
            Completed ({{ taskService.stats().completedTasks }})
          </button>
        </div>
      </div>

      <!-- Tasks Grid / Cards List -->
      <div class="tasks-grid">
        <div class="task-card glass-panel" *ngFor="let task of filteredTasks" [class.completed]="task.isCompleted">
          <div class="card-top">
            <label class="checkbox-container">
              <input type="checkbox" [checked]="task.isCompleted" (change)="toggleTask(task.id!)" />
              <span class="checkmark"></span>
            </label>
            <div class="task-actions">
              <button class="btn-icon-subtle" (click)="editTask.emit(task)" title="Edit Task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn-icon-subtle danger" (click)="deleteTask(task.id!)" title="Delete Task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>

          <h3 class="task-title">{{ task.title }}</h3>
          <p class="task-desc">{{ task.description }}</p>

          <div class="card-footer">
            <div class="tags-group">
              <span class="badge badge-violet" *ngIf="task.scheduledDay">{{ task.scheduledDay }} @ {{ task.scheduledTime || '09:00' }}</span>
              <span class="badge badge-cyan">{{ task.hours }} Hours</span>
            </div>
            <span class="due-date" *ngIf="task.date">Due: {{ task.date }}</span>
          </div>
        </div>

        <div class="empty-state-card glass-panel" *ngIf="filteredTasks.length === 0">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          <h3>No tasks found</h3>
          <p>No study tasks matching your selected filter or search query.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-manager-wrapper {
      max-width: 1300px;
      margin: 30px auto;
      padding: 0 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .manager-header {
      padding: 24px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .manager-header h2 { font-size: 1.75rem; color: #fff; }
    .manager-header .subtitle { color: var(--text-muted); font-size: 0.9rem; }

    .controls-bar {
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .search-box {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(10, 15, 29, 0.6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      padding: 8px 14px;
      flex: 1;
      max-width: 400px;
      color: var(--text-muted);
    }
    .search-box input {
      background: transparent;
      border: none;
      color: #fff;
      outline: none;
      width: 100%;
      font-size: 0.9rem;
    }

    .filter-tabs {
      display: flex;
      gap: 6px;
      background: rgba(10, 15, 29, 0.6);
      padding: 4px;
      border-radius: 8px;
      border: 1px solid var(--border-glass);
    }
    .filter-btn {
      padding: 8px 14px;
      background: transparent;
      border: none;
      border-radius: 6px;
      color: var(--text-muted);
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
    }
    .filter-btn.active {
      background: var(--accent-violet);
      color: #fff;
      font-weight: 600;
    }

    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 20px;
    }
    .task-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: var(--transition-smooth);
    }
    .task-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
    }
    .task-card.completed {
      opacity: 0.65;
    }
    .task-card.completed .task-title {
      text-decoration: line-through;
    }

    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .task-actions {
      display: flex;
      gap: 8px;
    }
    .btn-icon-subtle {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-glass);
      color: var(--text-muted);
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .btn-icon-subtle:hover { color: #fff; background: rgba(255, 255, 255, 0.12); }
    .btn-icon-subtle.danger:hover { color: var(--accent-rose); background: rgba(244, 63, 94, 0.15); }

    .task-title { font-size: 1.15rem; color: #fff; margin-bottom: 8px; font-weight: 600; }
    .task-desc { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 20px; line-height: 1.5; }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 14px;
      border-top: 1px solid var(--border-glass);
    }
    .tags-group { display: flex; gap: 8px; flex-wrap: wrap; }
    .due-date { font-size: 0.75rem; color: var(--text-dark); }

    .checkbox-container {
      position: relative;
      cursor: pointer;
      display: inline-block;
      width: 22px;
      height: 22px;
    }
    .checkbox-container input { opacity: 0; width: 0; height: 0; }
    .checkmark {
      position: absolute;
      top: 0; left: 0;
      height: 22px; width: 22px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--border-glass);
      border-radius: 6px;
    }
    .checkbox-container input:checked ~ .checkmark {
      background: var(--accent-emerald);
      border-color: var(--accent-emerald);
    }
    .checkbox-container input:checked ~ .checkmark:after {
      content: "";
      position: absolute;
      left: 7px; top: 3px;
      width: 5px; height: 10px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }

    .empty-state-card {
      grid-column: 1 / -1;
      padding: 60px 20px;
      text-align: center;
      color: var(--text-muted);
    }
    .empty-state-card svg { color: var(--accent-violet); margin-bottom: 12px; }
    .empty-state-card h3 { color: #fff; margin-bottom: 6px; }
  `]
})
export class TaskManagerComponent {
  public taskService = inject(TaskService);

  @Output() openAddTask = new EventEmitter<void>();
  @Output() editTask = new EventEmitter<TaskModel>();

  searchQuery = '';
  filterStatus: 'all' | 'pending' | 'completed' = 'all';

  get filteredTasks(): TaskModel[] {
    let list = this.taskService.tasks();

    if (this.filterStatus === 'pending') {
      list = list.filter(t => !t.isCompleted);
    } else if (this.filterStatus === 'completed') {
      list = list.filter(t => t.isCompleted);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    }

    return list;
  }

  toggleTask(id: number) {
    if (id) {
      this.taskService.toggleComplete(id).subscribe();
    }
  }

  deleteTask(id: number) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe();
    }
  }
}
