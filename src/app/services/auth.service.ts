import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface UserProfile {
  name: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);

  constructor() {
    this.checkInitialState();
  }

  get isLoggedIn$(): Observable<boolean> {
    return this.isLoggedInSubject.asObservable();
  }

  get currentUser$(): Observable<UserProfile | null> {
    return this.currentUserSubject.asObservable();
  }

  private checkInitialState() {
    const session = localStorage.getItem('wedding_user_session');
    if (session) {
      try {
        const user = JSON.parse(session);
        this.currentUserSubject.next(user);
        this.isLoggedInSubject.next(true);
      } catch {
        localStorage.removeItem('wedding_user_session');
      }
    }
  }

  login(user: UserProfile) {
    localStorage.setItem('wedding_user_session', JSON.stringify(user));
    this.currentUserSubject.next(user);
    this.isLoggedInSubject.next(true);
  }

  logout() {
    localStorage.removeItem('wedding_user_session');
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
  }
}
