import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { TaskModel } from '../../models/task.model';

@Component({
  selector: 'app-weekly-schedule',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="timetable-wrapper">
      <div class="timetable-header glass-panel">
        <div>
          <h2>Weekly Study Schedule</h2>
          <p class="subtitle">Visual timetable mapping tasks to scheduled days and time slots</p>
        </div>

        <div class="schedule-legend">
          <div class="legend-item"><span class="color-dot violet"></span> Study Sessions</div>
          <div class="legend-item"><span class="color-dot emerald"></span> Completed Tasks</div>
        </div>
      </div>

      <!-- Timetable Grid -->
      <div class="timetable-grid-container glass-panel">
        <div class="timetable-grid">
          <!-- Time Header Row -->
          <div class="time-header-corner">Time / Day</div>
          <div class="day-header-cell" *ngFor="let day of days">
            <span>{{ day }}</span>
          </div>

          <!-- Time Slots Rows -->
          <ng-container *ngFor="let slot of timeSlots">
            <div class="time-slot-label">{{ slot }}</div>
            <div class="schedule-cell" *ngFor="let day of days">
              <div 
                class="slot-task-badge" 
                *ngFor="let task of getTasksForSlot(day, slot)"
                [class.completed]="task.isCompleted"
                (click)="toggleTask(task.id!)"
              >
                <div class="task-badge-title">{{ task.title }}</div>
                <div class="task-badge-time">{{ task.hours }}h • {{ task.scheduledTime }}</div>
              </div>
            </div>
          </ng-container>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .timetable-wrapper {
      max-width: 1300px;
      margin: 30px auto;
      padding: 0 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .timetable-header {
      padding: 24px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .timetable-header h2 { font-size: 1.75rem; color: #fff; }
    .timetable-header .subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .schedule-legend { display: flex; gap: 16px; }
    .legend-item { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--text-muted); }
    .color-dot { width: 10px; height: 10px; border-radius: 50%; }
    .color-dot.violet { background: var(--accent-violet); }
    .color-dot.emerald { background: var(--accent-emerald); }

    .timetable-grid-container {
      padding: 20px;
      overflow-x: auto;
    }
    .timetable-grid {
      display: grid;
      grid-template-columns: 100px repeat(7, minmax(140px, 1fr));
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      background: rgba(10, 15, 29, 0.4);
    }

    .time-header-corner {
      padding: 14px;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--text-muted);
      background: rgba(18, 26, 47, 0.8);
      border-bottom: 1px solid var(--border-glass);
      border-right: 1px solid var(--border-glass);
      text-transform: uppercase;
    }
    .day-header-cell {
      padding: 14px;
      text-align: center;
      font-weight: 700;
      color: #fff;
      font-size: 0.9rem;
      background: rgba(18, 26, 47, 0.8);
      border-bottom: 1px solid var(--border-glass);
      border-right: 1px solid var(--border-glass);
    }

    .time-slot-label {
      padding: 16px 12px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      background: rgba(18, 26, 47, 0.5);
      border-bottom: 1px solid var(--border-glass);
      border-right: 1px solid var(--border-glass);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .schedule-cell {
      padding: 8px;
      min-height: 80px;
      border-bottom: 1px solid var(--border-glass);
      border-right: 1px solid var(--border-glass);
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: rgba(10, 15, 29, 0.2);
      transition: var(--transition-fast);
    }
    .schedule-cell:hover {
      background: rgba(139, 92, 246, 0.05);
    }

    .slot-task-badge {
      padding: 8px 10px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.3) 0%, rgba(139, 92, 246, 0.3) 100%);
      border: 1px solid rgba(139, 92, 246, 0.5);
      border-radius: 6px;
      cursor: pointer;
      transition: var(--transition-fast);
    }
    .slot-task-badge:hover {
      transform: scale(1.02);
      border-color: var(--accent-violet);
    }
    .slot-task-badge.completed {
      background: rgba(16, 185, 129, 0.2);
      border-color: rgba(16, 185, 129, 0.5);
    }
    .task-badge-title {
      font-size: 0.78rem;
      font-weight: 600;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .task-badge-time {
      font-size: 0.7rem;
      color: var(--accent-cyan);
      margin-top: 2px;
    }
  `]
})
export class WeeklyScheduleComponent {
  public taskService = inject(TaskService);

  days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  timeSlots = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

  getTasksForSlot(day: string, slot: string): TaskModel[] {
    return this.taskService.tasks().filter(t => {
      if (t.scheduledDay !== day) return false;
      if (!t.scheduledTime) return slot === '10:00'; // Default fallback
      const taskHour = parseInt(t.scheduledTime.split(':')[0], 10);
      const slotHour = parseInt(slot.split(':')[0], 10);
      return Math.abs(taskHour - slotHour) < 2;
    });
  }

  toggleTask(id: number) {
    this.taskService.toggleComplete(id).subscribe();
  }
}
