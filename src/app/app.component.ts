import { Component } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  template: `
  <mat-toolbar color="primary">
    <span style="cursor:pointer" (click)="goHome()">Party Management</span>
    <span class="spacer"></span>
    <ng-container *ngIf="(auth.isLogged$ | async); else loggedOut">
      <button mat-icon-button aria-label="logout" (click)="logout()" matTooltip="Logout">
        <mat-icon>logout</mat-icon>
      </button>
    </ng-container>
    <ng-template #loggedOut></ng-template>
  </mat-toolbar>

  <div class="container">
    <router-outlet></router-outlet>
  </div>
  `,
  styles: [`.spacer{flex:1 1 auto}.container{padding:16px}`]
})
export class AppComponent {
  constructor(public auth: AuthService, private router: Router) {}
  logout() { this.auth.logout(); }
  goHome() { this.router.navigate(['/']); }
}
