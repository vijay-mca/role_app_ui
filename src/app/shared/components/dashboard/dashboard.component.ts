import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../core/common.service';
import { HttpStatusCode } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard', // Component selector to be used in HTML
  templateUrl: './dashboard.component.html', // Template file path
  styleUrl: './dashboard.component.scss' // Stylesheet file path
})
export class DashboardComponent implements OnInit {

  /**
   * Stores details of the currently logged-in user.
   * This is populated when the component initializes.
   */
  user = {
    id: 0,         // Unique user ID
    name: '',      // Full name of the user
    role: '',      // User role (e.g., Admin, User)
    email: '',     // Email address
    mobile: '',    // Mobile phone number
    address: '',   // Residential address
    pincode: ''    // Postal code
  };

  /**
   * @param commonService - Service containing shared application logic and API calls.
   * @param router - Angular Router service for navigation.
   */
  constructor(
    private commonService: CommonService,
    private router: Router
  ) { }

  /**
   * Lifecycle hook called when the component is initialized.
   * Fetches and populates the logged-in user's data from the backend.
   * 
   * @returns {Promise<void>} A promise that resolves once the user data is loaded.
   */
  async ngOnInit(): Promise<void> {
    try {
      // Call backend API to get details of the logged-in user
      const response = await this.commonService.getLoggedInUser();

      if (response.statusCode === HttpStatusCode.Ok && response.status === 'success') {
        // Destructure and map API response data to the local user object
        const { userId, userName, email, mobile, address, pincode, roleName } = response.data;

        this.user = {
          id: userId,
          name: userName,
          role: roleName,
          email,
          mobile,
          address,
          pincode
        };
      } else {
        // Log a warning if API response is unsuccessful
        console.error('Failed to load user data', response.message || '');
      }
    } catch (error) {
      // Log any unexpected runtime or network errors
      console.error('Error fetching user data:', error);
    }
  }

  /**
   * Logs out the current user and navigates to the logout route.
   * The route prefix is determined based on the application context.
   */
  logout(): void {
    const routePrefix = this.commonService.getPathPrefix();
    this.router.navigate([`${routePrefix}/logout`]);
  }
}
