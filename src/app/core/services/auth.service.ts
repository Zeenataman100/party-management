import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'pms_token';
  public isLogged$ = new BehaviorSubject<boolean>(!!this.getToken());

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string): Observable<any> {
    const url = `${environment.apiBase}login/`;
    const body = new FormData();
    body.append('username', username);
    body.append('password', password);
    return this.http.post<any>(url, body).pipe(
      map(res => {
        // flexible token extraction
        const token = res?.token || res?.data?.token || res?.auth_token || res?.token_value || res?.access;
        if (token) {
          localStorage.setItem(this.tokenKey, token);
          this.isLogged$.next(true);
        }
        return res;
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.isLogged$.next(false);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}
