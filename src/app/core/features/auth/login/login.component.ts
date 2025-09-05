import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loading = false;
  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private snack: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {}

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { username, password } = this.loginForm.value;
    this.auth.login(username!, password!).subscribe({
      next: () => {
        this.loading = false;
        this.snack.open('Login successful', 'Close', { duration: 2000 });
        this.router.navigate(['/parties']);
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Login failed';
        this.snack.open(msg, 'Close', { duration: 3000 });
      }
    });
  }
}
