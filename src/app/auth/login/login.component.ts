import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { CommonService } from '../../core/common.service';
import { MessageEnum } from '../../shared/enum/message.enum';

@Component({
  selector: 'app-login', // Component selector for HTML usage
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  /**
   * @property type
   * @description Determines the login type (e.g., 'admin', 'user'), passed from parent component.
   */
  @Input() type: string = '';

  /**
   * @property fgAdminLogin
   * @description Reactive form group for admin login fields.
   */
  fgAdminLogin!: FormGroup;

  isLoader: boolean = false;

  /**
   * @constructor
   * @param auth - Service for authentication API calls
   * @param router - Angular router for navigation
   * @param fb - FormBuilder for creating reactive form
   * @param cookieService - Service to store and retrieve cookies
   * @param commonService - Shared service for showing messages and storing routes
   */
  constructor(
    private auth: AuthService,
    private router: Router,
    private fb: FormBuilder,
    private cookieService: CookieService,
    private commonService: CommonService
  ) { }

  /**
   * @method ngOnInit
   * @description Initializes the reactive login form with validators.
   */
  ngOnInit(): void {
    this.fgAdminLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]], // Email is required and must be in correct format
      password: ['', [Validators.required, Validators.minLength(6)]] // Password must be at least 6 characters
    });
  }

  /**
   * @getter fcEmail
   * @description Returns the email FormControl instance for easy access in code.
   */
  get fcEmail(): FormControl {
    return this.fgAdminLogin.get('email') as FormControl;
  }

  /**
   * @getter fcPassword
   * @description Returns the password FormControl instance for easy access in code.
   */
  get fcPassword(): FormControl {
    return this.fgAdminLogin.get('password') as FormControl;
  }

  /**
   * @method login
   * @description Authenticates the admin user and navigates to dashboard on success.
   * @returns {Promise<void>} - No return value; navigates or shows error message.
   */
  async login(): Promise<void> {
    try {
      this.isLoader = true;
      // Prepare login payload from form values
      const payload = {
        email: this.fcEmail.value,
        password: this.fcPassword.value,
        type: this.type
      };

      // Call AuthService to perform login (assumes service returns decrypted, formatted JSON)
      const response = await this.auth.login(payload);

      // If login is successful
      if (response.statusCode === 200 && response.status === 'success') {
        const { token, modules } = response.data;

        // Store routes in common service for role-based navigation
        this.commonService.routes = modules?.map((module: any) => ({
          id: module.id,
          name: module.name,
          routeSlug: module.routeSlug
        })) || [];

        // Set cookie expiry (2 hours from now)
        const expireDate = new Date();
        expireDate.setHours(expireDate.getHours() + 2);

        // Save authentication token in cookies
        this.cookieService.set('X-AUTH', token, { path: '/' });

        // Redirect to respective dashboard
        this.router.navigate([`${this.type}/dashboard`]);

      } else {
        // Show error if login failed
        this.commonService.showError(response.message || 'Login failed');
      }

    } catch (error) {
      // Catch network/server errors and show a generic message
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }
}
