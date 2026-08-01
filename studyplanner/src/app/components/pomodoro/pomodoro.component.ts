import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pomodoro',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pomodoro-wrapper">
      <div class="pomodoro-card glass-panel">
        <!-- Mode Selectors -->
        <div class="mode-tabs">
          <button class="mode-btn" [class.active]="mode === 'focus'" (click)="setMode('focus')">
            🧠 Focus Session (25m)
          </button>
          <button class="mode-btn" [class.active]="mode === 'shortBreak'" (click)="setMode('shortBreak')">
            ☕ Short Break (5m)
          </button>
          <button class="mode-btn" [class.active]="mode === 'longBreak'" (click)="setMode('longBreak')">
            🌴 Long Break (15m)
          </button>
        </div>

        <!-- Circular Visual Timer -->
        <div class="timer-circle-container">
          <svg class="progress-ring-svg" width="260" height="260">
            <circle class="ring-bg" cx="130" cy="130" r="110"></circle>
            <circle 
              class="ring-progress" 
              cx="130" 
              cy="130" 
              r="110"
              [style.strokeDashoffset]="strokeOffset"
            ></circle>
          </svg>
          <div class="timer-center-content">
            <div class="timer-text">{{ formattedTime }}</div>
            <div class="timer-mode-label">{{ modeLabel }}</div>
          </div>
        </div>

        <!-- Controls -->
        <div class="timer-controls">
          <button class="btn btn-primary btn-lg" (click)="toggleTimer()">
            <svg *ngIf="!isRunning" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <svg *ngIf="isRunning" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            <span>{{ isRunning ? 'Pause Session' : 'Start Focus' }}</span>
          </button>

          <button class="btn btn-secondary btn-lg" (click)="resetTimer()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            <span>Reset</span>
          </button>
        </div>

        <!-- Session Statistics -->
        <div class="session-stats">
          <div class="session-stat-box">
            <span class="box-num">{{ completedSessions }}</span>
            <span class="box-lbl">Completed Sessions</span>
          </div>
          <div class="session-stat-box">
            <span class="box-num">{{ totalFocusMinutes }}m</span>
            <span class="box-lbl">Total Focus Time</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pomodoro-wrapper {
      max-width: 800px;
      margin: 40px auto;
      padding: 0 24px;
    }
    .pomodoro-card {
      padding: 40px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 32px;
    }
    .mode-tabs {
      display: flex;
      gap: 8px;
      background: rgba(10, 15, 29, 0.6);
      padding: 6px;
      border-radius: 12px;
      border: 1px solid var(--border-glass);
    }
    .mode-btn {
      padding: 10px 18px;
      background: transparent;
      border: none;
      border-radius: 8px;
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      transition: var(--transition-fast);
    }
    .mode-btn.active {
      background: var(--gradient-primary);
      color: #fff;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .timer-circle-container {
      position: relative;
      width: 260px;
      height: 260px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .progress-ring-svg {
      transform: rotate(-90deg);
    }
    .ring-bg {
      fill: none;
      stroke: rgba(255, 255, 255, 0.05);
      stroke-width: 12;
    }
    .ring-progress {
      fill: none;
      stroke: var(--accent-violet);
      stroke-width: 12;
      stroke-linecap: round;
      stroke-dasharray: 691; /* 2 * PI * 110 */
      transition: stroke-dashoffset 1s linear;
    }
    .timer-center-content {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .timer-text {
      font-size: 3.5rem;
      font-weight: 800;
      color: #fff;
      font-family: 'Outfit', sans-serif;
      line-height: 1;
    }
    .timer-mode-label {
      font-size: 0.85rem;
      color: var(--accent-cyan);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-top: 8px;
      font-weight: 600;
    }

    .timer-controls {
      display: flex;
      gap: 16px;
    }
    .btn-lg {
      padding: 12px 28px;
      font-size: 1.05rem;
    }

    .session-stats {
      display: flex;
      gap: 20px;
      width: 100%;
      max-width: 450px;
    }
    .session-stat-box {
      flex: 1;
      background: rgba(10, 15, 29, 0.5);
      border: 1px solid var(--border-glass);
      padding: 16px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .box-num {
      font-size: 1.4rem;
      font-weight: 700;
      color: #fff;
      font-family: 'Outfit', sans-serif;
    }
    .box-lbl {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 2px;
    }
  `]
})
export class PomodoroComponent implements OnDestroy {
  mode: 'focus' | 'shortBreak' | 'longBreak' = 'focus';
  timeLeft: number = 25 * 60;
  totalTime: number = 25 * 60;
  isRunning: boolean = false;
  timerRef: any = null;

  completedSessions = 3;
  totalFocusMinutes = 75;

  get formattedTime(): string {
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  get modeLabel(): string {
    if (this.mode === 'focus') return 'Focus Time';
    if (this.mode === 'shortBreak') return 'Short Break';
    return 'Long Break';
  }

  get strokeOffset(): number {
    const circumference = 691;
    const progress = this.timeLeft / this.totalTime;
    return circumference * (1 - progress);
  }

  setMode(newMode: 'focus' | 'shortBreak' | 'longBreak') {
    this.pauseTimer();
    this.mode = newMode;
    if (newMode === 'focus') this.totalTime = 25 * 60;
    else if (newMode === 'shortBreak') this.totalTime = 5 * 60;
    else this.totalTime = 15 * 60;

    this.timeLeft = this.totalTime;
  }

  toggleTimer() {
    if (this.isRunning) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  }

  startTimer() {
    this.isRunning = true;
    this.timerRef = setInterval(() => {
      if (this.timeLeft > 0) {
        this.timeLeft--;
      } else {
        this.pauseTimer();
        if (this.mode === 'focus') {
          this.completedSessions++;
          this.totalFocusMinutes += 25;
          alert('Focus Session completed! Time for a short break. 🎉');
          this.setMode('shortBreak');
        } else {
          alert('Break finished! Ready for the next study session? 💪');
          this.setMode('focus');
        }
      }
    }, 1000);
  }

  pauseTimer() {
    this.isRunning = false;
    if (this.timerRef) {
      clearInterval(this.timerRef);
      this.timerRef = null;
    }
  }

  resetTimer() {
    this.pauseTimer();
    this.timeLeft = this.totalTime;
  }

  ngOnDestroy() {
    this.pauseTimer();
  }
}
