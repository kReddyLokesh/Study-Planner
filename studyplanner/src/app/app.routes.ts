import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { TaskManagerComponent } from './components/task-manager/task-manager.component';
import { WeeklyScheduleComponent } from './components/weekly-schedule/weekly-schedule.component';
import { PomodoroComponent } from './components/pomodoro/pomodoro.component';
import { ProfileComponent } from './components/profile/profile.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'tasks', component: TaskManagerComponent, canActivate: [authGuard] },
  { path: 'schedule', component: WeeklyScheduleComponent, canActivate: [authGuard] },
  { path: 'pomodoro', component: PomodoroComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
