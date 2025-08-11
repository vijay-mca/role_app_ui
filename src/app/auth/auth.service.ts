import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, lastValueFrom, map } from "rxjs";
import { environment } from "../../environments/environment.development";
import { CommonService } from "../core/common.service";
import { EncryptionService } from "../core/encryption.service";

/**
 * Interface representing a standard API response.
 * 
 * @template T - Optional type for the `data` field.
 */
interface ApiResponse<T = any> {
  status: string;          // API status ("success", "error", etc.)
  statusCode: number;      // HTTP-like status code (200, 400, 500, etc.)
  message: string;         // API message or description
  data?: T;                 // Response payload data (optional)
  error?: any;              // Error details if any (optional)
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(
    private http: HttpClient,                // Angular's HTTP client
    private commonService: CommonService,    // Common helper service (error handling, utilities)
    private encryptionService: EncryptionService // Handles encryption/decryption logic
  ) { }

  /**
   * Sends a POST request to the API with encryption/decryption handling.
   * 
   * @param endpoint - API endpoint relative to `environment.apiUrl` (e.g., "admin/login").
   * @param params - Request body parameters (can be plain object or encrypted payload).
   * @returns Promise<ApiResponse> - Decrypted and parsed API response.
   */
  private async postRequest(endpoint: string, params: any): Promise<ApiResponse> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return await lastValueFrom(
      this.http.post<any>(url, params).pipe(
        map(response => this.commonService.decryptAndFormatResponse(response)),
        catchError(error => this.commonService.handleApiError(error))
      )
    );
  }

  /**
   * Sends a GET request to the API with encryption/decryption handling.
   * 
   * @param endpoint - API endpoint relative to `environment.apiUrl` (e.g., "verify").
   * @returns Promise<ApiResponse> - Decrypted and parsed API response.
   */
  private async getRequest(endpoint: string): Promise<ApiResponse> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return await lastValueFrom(
      this.http.get<any>(url).pipe(
        map(response => this.commonService.decryptAndFormatResponse(response)),
        catchError(error => this.commonService.handleApiError(error))
      )
    );
  }

  /**
   * Calls the `admin/login` API to authenticate a user.
   * 
   * @param params - Login credentials and additional metadata.
   * Example: { username: string, password: string }
   * @returns Promise<ApiResponse> - API response with user session/token info.
   */
  login(params: any): Promise<ApiResponse> {
    return this.postRequest('admin/login', params);
  }

  /**
   * Calls the `verify` API to check if the current session/token is valid.
   * 
   * @returns Promise<ApiResponse> - API response indicating session validity.
   */
  verify(): Promise<ApiResponse> {
    return this.getRequest('verify');
  }
}
