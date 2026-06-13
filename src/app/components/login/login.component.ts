import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  // Phone OTP Flow State
  phoneNumber = '';
  otpCode = '';
  otpSent = false;
  isVerifyingOtp = false;

  // Email Flow State
  email = '';
  password = '';

  // Generic State
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // If already logged in, redirect to gallery
    this.authService.isLoggedIn$.subscribe(loggedIn => {
      if (loggedIn) {
        this.router.navigate(['/templates']);
      }
    });
  }

  sendOtp() {
    if (!this.phoneNumber || this.phoneNumber.length < 10) {
      this.errorMessage = 'Please enter a valid phone number.';
      return;
    }
    this.errorMessage = '';
    this.otpSent = true;
  }

  verifyOtp() {
    if (this.otpCode === '123456') {
      this.errorMessage = '';
      this.isVerifyingOtp = true;
      
      // Simulate verification API delay
      setTimeout(() => {
        this.authService.login({
          name: 'Uday Kumar',
          phone: this.phoneNumber,
          avatarUrl: ''
        });
        this.isVerifyingOtp = false;
        this.router.navigate(['/templates']);
      }, 1000);
    } else {
      this.errorMessage = 'Incorrect OTP. Please enter 123456 for demo.';
    }
  }

  loginWithSocial(platform: string) {
    this.authService.login({
      name: `${platform} User`,
      email: `user@${platform.toLowerCase()}.com`,
      avatarUrl: ''
    });
    this.router.navigate(['/templates']);
  }

  loginWithEmail() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter email and password.';
      return;
    }
    this.errorMessage = '';
    this.authService.login({
      name: this.email.split('@')[0],
      email: this.email,
      avatarUrl: ''
    });
    this.router.navigate(['/templates']);
  }

  goBack() {
    this.router.navigate(['/templates']);
  }
}
