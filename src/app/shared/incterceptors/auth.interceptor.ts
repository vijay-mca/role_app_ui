import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { CommonService } from '../../core/common.service';
import { EncryptionService } from '../../core/encryption.service';  // Service for AES encryption/decryption
import { environment } from '../../../environments/environment.development';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    /**
     * Constructor to inject required services.
     * 
     * @param cookieService - Used to retrieve cookies (e.g., JWT token from browser cookies).
     * @param commonService - Provides shared application data (e.g., current module ID).
     * @param encryptionService - Handles AES encryption and IV (Initialization Vector) generation.
     */
    constructor(
        private cookieService: CookieService,
        private commonService: CommonService,
        private encryptionService: EncryptionService
    ) { }

    /**
     * Intercepts all outgoing HTTP requests to:
     * 1. Attach authentication token from cookies.
     * 2. Encrypt request body using AES encryption.
     * 3. Add additional headers like API credentials, Module ID, and IV.
     * 
     * @param req - Original outgoing HTTP request.
     * @param next - HTTP handler to pass the modified request forward.
     * @returns Observable<HttpEvent<any>> - The processed HTTP event stream.
     */
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // Retrieve JWT authentication token from browser cookies
        const authToken = this.cookieService.get('X-AUTH');

        // Generate a unique Initialization Vector (IV) for AES encryption
        const iv = this.encryptionService.generateIv();

        // Prepare encrypted request body if original body exists
        let encryptedBody = null;
        if (req.body) {
            // Encrypt the JSON stringified request body
            encryptedBody = {
                data: this.encryptionService.encrypt(JSON.stringify(req.body), iv),
                iv: iv // Include IV in body for verification (optional, since it's also in headers)
            };
        }

        // Clone the request to add authentication, API credentials, and encrypted body
        const authReq = req.clone({
            body: encryptedBody ?? null, // Use encrypted body, else null if no body
            setHeaders: {
                Authorization: `Bearer ${authToken}`, // Attach JWT token
                'X-API-USER': this.encryptionService.encrypt(environment.apiUser, iv), // Static API username
                'X-API-PASS': this.encryptionService.encrypt(environment.apiPass, iv), // Static API password
                Module: this.commonService.moduleId.toString(), // Current module ID for backend authorization
                'X-IV': iv // Send IV in headers so server can decrypt
            }
        });

        // Pass the modified request to the next interceptor or HTTP handler
        return next.handle(authReq);
    }
}
