import { Component, Input, Output, EventEmitter, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { TaskModel } from '../../models/task.model';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ task.id ? 'Edit Study Task' : 'Create New Study Task' }}</h3>
          <button class="close-btn" (click)="close.emit()">&times;</button>
        </div>

        <form (ngSubmit)="saveTask()">
          <div class="form-group">
            <label class="form-label">Task Title</label>
            <input type="text" class="form-control" [(ngModel)]="taskData.title" name="title" placeholder="e.g. Data Structures Binary Trees" required />
          </div>

          <div class="form-group">
            <label class="form-label">Description / Topics</label>
            <textarea class="form-control" [(ngModel)]="taskData.description" name="description" rows="3" placeholder="Outline specific study goals or chapter topics..."></textarea>
          </div>

          <div class="form-row">
            <div class="form-group col">
              <label class="form-label">Target Date</label>
              <input type="date" class="form-control" [(ngModel)]="taskData.date" name="date" required />
            </div>

            <div class="form-group col">
              <label class="form-label">Estimated Hours</label>
              <input type="number" class="form-control" [(ngModel)]="taskData.hours" name="hours" min="1" max="24" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group col">
              <label class="form-label">Scheduled Day</label>
              <select class="form-control" [(ngModel)]="taskData.scheduledDay" name="scheduledDay">
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </div>

            <div class="form-group col">
              <label class="form-label">Time Slot</label>
              <select class="form-control" [(ngModel)]="taskData.scheduledTime" name="scheduledTime">
                <option value="08:00">08:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="14:00">02:00 PM</option>
                <option value="16:00">04:00 PM</option>
                <option value="18:00">06:00 PM</option>
                <option value="20:00">08:00 PM</option>
              </select>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="close.emit()">Cancel</button>
            <button type="submit" class="btn btn-primary">
              <span>{{ task.id ? 'Save Changes' : 'Create Task' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .modal-header h3 { color: #fff; font-size: 1.35rem; }
    .close-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 1.8rem;
      cursor: pointer;
    }
    .close-btn:hover { color: #fff; }

    .form-row {
      display: flex;
      gap: 14px;
    }
    .col { flex: 1; }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--border-glass);
    }
  `]
})
export class TaskModalComponent implements OnInit {
  @Input() task: Partial<TaskModel> = {};
  @Output() close = new EventEmitter<void>();

  public taskService = inject(TaskService);

  taskData: TaskModel = {
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    hours: 2,
    isCompleted: false,
    scheduledDay: 'Monday',
    scheduledTime: '10:00'
  };

  ngOnInit() {
    if (this.task && this.task.title) {
      this.taskData = { ...this.taskData, ...this.task };
    }
  }

  saveTask() {
    if (!this.taskData.title.trim()) return;

    if (this.task.id) {
      this.taskService.updateTask(this.task.id, this.taskData).subscribe(() => {
        this.close.emit();
      });
    } else {
      this.taskService.addTask(this.taskData).subscribe(() => {
        this.close.emit();
      });
    }
  }
}
