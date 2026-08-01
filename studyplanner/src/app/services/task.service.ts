import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { TaskModel, TaskStats } from '../models/task.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'http://localhost:5001/api/Tasks'; // C# TaskApi default endpoint

  public tasks = signal<TaskModel[]>([]);

  public stats = computed<TaskStats>(() => {
    const list = this.tasks() || [];
    const totalTasks = list.length;
    const completedTasks = list.filter(t => t.isCompleted).length;
    const pendingTasks = totalTasks - completedTasks;
    const totalHours = list.reduce((acc, t) => acc + (t.hours || 0), 0);
    const completedHours = list.filter(t => t.isCompleted).reduce((acc, t) => acc + (t.hours || 0), 0);
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      totalHours,
      completedHours,
      completionRate,
      streakDays: list.length > 0 ? 5 : 0
    };
  });

  constructor(private http: HttpClient, private authService: AuthService) {
    this.initTasks();
  }

  private initTasks() {
    try {
      const initial = this.loadInitialTasks();
      this.tasks.set(initial);
      this.refreshTasks().subscribe();
    } catch (e) {
      console.error('TaskService init error:', e);
    }
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.jwtToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  private loadInitialTasks(): TaskModel[] {
    const stored = localStorage.getItem('study_planner_tasks');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return [
      {
        id: 101,
        userId: 1,
        title: 'Data Structures & Algorithms Assignment',
        description: 'Implement Binary Search Trees and Graph Traversal algorithms in C#.',
        date: new Date().toISOString().split('T')[0],
        hours: 3,
        isCompleted: false,
        scheduledDay: 'Monday',
        scheduledTime: '10:00'
      },
      {
        id: 102,
        userId: 1,
        title: 'Review Angular Signals & Reactive Forms',
        description: 'Read official documentation on Standalone Components and State Management.',
        date: new Date().toISOString().split('T')[0],
        hours: 2,
        isCompleted: true,
        scheduledDay: 'Tuesday',
        scheduledTime: '14:00'
      },
      {
        id: 103,
        userId: 1,
        title: 'Database Systems Architecture Lab',
        description: 'Design PostgreSQL schemas, write Entity Framework migrations.',
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        hours: 4,
        isCompleted: false,
        scheduledDay: 'Wednesday',
        scheduledTime: '11:00'
      },
      {
        id: 104,
        userId: 1,
        title: 'Software Engineering Sprint Review',
        description: 'Prepare presentation slides for team project demo.',
        date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
        hours: 2,
        isCompleted: false,
        scheduledDay: 'Thursday',
        scheduledTime: '15:30'
      }
    ];
  }

  private persistLocal(tasks: TaskModel[]) {
    localStorage.setItem('study_planner_tasks', JSON.stringify(tasks));
    this.tasks.set(tasks);
  }

  refreshTasks(): Observable<TaskModel[]> {
    const headers = this.getAuthHeaders();
    return this.http.get<TaskModel[]>(`${this.apiUrl}/user`, { headers }).pipe(
      tap((res) => {
        if (res && Array.isArray(res)) {
          this.persistLocal(res);
        }
      }),
      catchError(err => {
        return of(this.tasks());
      })
    );
  }

  addTask(task: TaskModel): Observable<TaskModel> {
    const headers = this.getAuthHeaders();
    return this.http.post<TaskModel>(this.apiUrl, task, { headers }).pipe(
      tap((created) => {
        const current = this.tasks();
        this.persistLocal([...current, created]);
      }),
      catchError(() => {
        const newTask: TaskModel = { ...task, id: Date.now(), userId: 1 };
        const current = this.tasks();
        this.persistLocal([...current, newTask]);
        return of(newTask);
      })
    );
  }

  updateTask(id: number, updated: TaskModel): Observable<TaskModel> {
    const headers = this.getAuthHeaders();
    return this.http.put<TaskModel>(`${this.apiUrl}/${id}`, updated, { headers }).pipe(
      tap(() => {
        const current = this.tasks().map(t => t.id === id ? { ...t, ...updated } : t);
        this.persistLocal(current);
      }),
      catchError(() => {
        const current = this.tasks().map(t => t.id === id ? { ...t, ...updated } : t);
        this.persistLocal(current);
        return of(updated);
      })
    );
  }

  deleteTask(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.delete(`${this.apiUrl}/${id}`, { headers, responseType: 'text' }).pipe(
      tap(() => {
        const current = this.tasks().filter(t => t.id !== id);
        this.persistLocal(current);
      }),
      catchError(() => {
        const current = this.tasks().filter(t => t.id !== id);
        this.persistLocal(current);
        return of('Deleted');
      })
    );
  }

  toggleComplete(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/${id}/toggle-complete`, {}, { headers }).pipe(
      tap(() => {
        const current = this.tasks().map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t);
        this.persistLocal(current);
      }),
      catchError(() => {
        const current = this.tasks().map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t);
        this.persistLocal(current);
        return of({ message: 'Task updated' });
      })
    );
  }
}
