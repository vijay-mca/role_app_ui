import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot, CanActivateChild } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { EncryptionService } from './encryption.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { CookieService } from 'ngx-cookie-service';
import { CommonService } from './common.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(
    private http: HttpClient,
    private encryptionService: EncryptionService,
    private router: Router,
    private cookieService: CookieService,
    private commonService: CommonService
  ) { }

  /**
   * Verifies the user's authentication token with the backend.
   * 
   * @returns A Promise resolving to the API verification response object, 
   *          or `null` if the request fails unexpectedly.
   */
  async verify(): Promise<any> {
    try {
      // Perform API call to /verify endpoint
      return await lastValueFrom(
        this.http.get<any>(`${environment.apiUrl}/verify`).pipe(
          map(res => this.commonService.decryptAndFormatResponse(res)),
          catchError(error => this.commonService.handleApiError(error))
        )
      );
    } catch {
      // Any unexpected error results in a null return
      return null;
    }
  }

  /**
   * Main route guard logic.
   * Validates the user's session/token and ensures they have permission to access the route.
   * 
   * @param route - Current route snapshot being accessed.
   * @param state - Current router state snapshot.
   * @returns Promise<boolean> - `true` if allowed to proceed, otherwise `false` with a redirect.
   */
  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    // Get token from cookies
    const token = this.cookieService.get('X-AUTH');

    // If token doesn't exist, redirect to logout
    if (!token) {
      this.router.navigate([`${this.commonService.getPathPrefix()}/logout`]);
      return false;
    }

    // Load routes/modules if not already fetched
    if (this.commonService.routes.length === 0) {
      await this.commonService.getUserModules();
    }

    // Match current URL to a module and extract its ID
    const moduleId = this.commonService.routes.find(route => route.routeSlug === state.url)?.id || 0;

    // If non-root URL and no module match, block access
    if (state.url !== '/' && moduleId === 0) {
      this.router.navigate([`${this.commonService.getPathPrefix()}/logout`]);
      return false;
    }

    // Call backend to verify token
    const verificationResult = await this.verify();

    // If verification API fails, log out
    if (!verificationResult) {
      this.router.navigate([`${this.commonService.getPathPrefix()}/logout`]);
      return false;
    }

    // Store moduleId for shared app access
    this.commonService.moduleId = moduleId;

    // Parse decrypted JSON
    const { statusCode, status } = verificationResult;

    // Allow navigation only if verification passes
    if (statusCode === 200 && status === 'success') {
      this.commonService.isAdmin = verificationResult.data.data.role === 1;
      return true;
    } else {
      // Otherwise, redirect to logout
      this.router.navigate([`${this.commonService.getPathPrefix()}/logout`]);
      return false;
    }
  }

  /**
   * Child route guard.
   * Delegates access control to `canActivate`.
   * 
   * @param childRoute - Child route snapshot.
   * @param state - Current router state.
   * @returns Promise<boolean> - True if access is allowed.
   */
  async canActivateChild(childRoute: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    return await this.canActivate(childRoute, state);
  }
}
