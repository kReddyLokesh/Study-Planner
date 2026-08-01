import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { TaskModalComponent } from './components/task-modal/task-modal.component';
import { TaskModel } from './models/task.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    TaskModalComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  showTaskModal: boolean = false;
  selectedTaskForEdit: Partial<TaskModel> = {};

  openAddTaskModal() {
    this.selectedTaskForEdit = {};
    this.showTaskModal = true;
  }

  openEditTaskModal(task: TaskModel) {
    this.selectedTaskForEdit = task;
    this.showTaskModal = true;
  }
}
