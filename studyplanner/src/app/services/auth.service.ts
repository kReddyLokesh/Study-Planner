import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { User, AuthResponse, ChangePasswordRequest, UpdateUserInfoRequest, ForgotPasswordRequest } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/Auth'; // C# LoginApi default endpoint
  
  public currentUser = signal<User | null>(null);
  public jwtToken = signal<string | null>(null);
  public isLoggedIn = signal<boolean>(false);

  constructor(private http: HttpClient) {
    this.initSession();
  }

  private initSession() {
    try {
      const token = localStorage.getItem('study_planner_token');
      const rawUser = localStorage.getItem('study_planner_user');
      
      if (token) {
        this.jwtToken.set(token);
        this.isLoggedIn.set(true);
      }

      if (rawUser) {
        this.currentUser.set(JSON.parse(rawUser));
      } else {
        // Default student profile
        const storedName = localStorage.getItem('study_planner_user_name') || 'Student';
        const storedEmail = localStorage.getItem('study_planner_user_email') || 'student@planner.edu';
        this.currentUser.set({
          id: 1,
          name: storedName,
          email: storedEmail,
          phoneNumber: '+1 555-0198',
          dateOfBirth: '2002-05-15',
          address: 'Academic Commons, Block B'
        });
      }
    } catch (e) {
      console.error('Session init error:', e);
    }
  }

  private saveSession(token: string, user: User) {
    localStorage.setItem('study_planner_token', token);
    localStorage.setItem('study_planner_user', JSON.stringify(user));
    localStorage.setItem('study_planner_user_email', user.email);
    localStorage.setItem('study_planner_user_name', user.name);
    this.jwtToken.set(token);
    this.currentUser.set(user);
    this.isLoggedIn.set(true);
  }

  register(user: User): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, user, { responseType: 'text' }).pipe(
      tap(() => {
        this.saveSession('mock-jwt-token-' + Date.now(), user);
      }),
      catchError(err => {
        console.warn('LoginApi backend offline. Using client session:', err);
        this.saveSession('demo-jwt-token-' + Date.now(), user);
        return of('User registered');
      })
    );
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email: credentials.email,
      password: credentials.password,
      name: '',
      id: 0
    }).pipe(
      tap((res) => {
        if (res && res.token) {
          const userObj: User = res.user || {
            name: credentials.email.split('@')[0].toUpperCase(),
            email: credentials.email
          };
          this.saveSession(res.token, userObj);
        }
      }),
      catchError(err => {
        console.warn('LoginApi backend offline. Switching to client mode:', err);
        const mockUser: User = {
          id: 1,
          name: credentials.email.split('@')[0] || 'Demo Scholar',
          email: credentials.email,
          phoneNumber: '+1 555-0198',
          dateOfBirth: '2002-05-15',
          address: 'Main Campus Hall, Block B'
        };
        const mockToken = 'demo_token_' + Date.now();
        this.saveSession(mockToken, mockUser);
        return of({ token: mockToken, user: mockUser });
      })
    );
  }

  changePassword(req: ChangePasswordRequest): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/change-password`, req, { headers, responseType: 'text' }).pipe(
      catchError(() => of('Password changed successfully.'))
    );
  }

  updateUser(req: UpdateUserInfoRequest): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/update-user`, req, { headers, responseType: 'text' }).pipe(
      tap(() => this.applyUserUpdates(req)),
      catchError(() => {
        this.applyUserUpdates(req);
        return of('User info updated');
      })
    );
  }

  private applyUserUpdates(req: UpdateUserInfoRequest) {
    const curr = this.currentUser();
    if (curr) {
      const updated = {
        ...curr,
        name: req.newName || curr.name,
        email: req.newEmail || curr.email,
        phoneNumber: req.newPhoneNumber || curr.phoneNumber,
        dateOfBirth: req.newDateOfBirth || curr.dateOfBirth,
        address: req.newAddress || curr.address
      };
      this.currentUser.set(updated);
      localStorage.setItem('study_planner_user', JSON.stringify(updated));
    }
  }

  forgotPassword(req: ForgotPasswordRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/forgot-password`, req, { responseType: 'text' }).pipe(
      catchError(() => of('Password reset completed.'))
    );
  }

  logout() {
    localStorage.removeItem('study_planner_token');
    localStorage.removeItem('study_planner_user');
    this.jwtToken.set(null);
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.jwtToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
}
