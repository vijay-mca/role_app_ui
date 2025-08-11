import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, lastValueFrom, map } from "rxjs";
import { environment } from "../../../environments/environment.development";
import { EncryptionService } from "../../core/encryption.service";
import { CommonService } from "../../core/common.service";

@Injectable({ providedIn: 'root' })
export class UsersService {
  constructor(
    private http: HttpClient,
    private encryptionService: EncryptionService,
    private commonService: CommonService
  ) { }

  /**
   * Sends a POST request to the API, then decrypts and formats the response.
   * 
   * @param endpoint - The API endpoint (relative path, without base URL).
   * @param params - Request body parameters to send.
   * @returns Promise resolving to the decrypted and formatted API response.
   */
  private async postRequest(endpoint: string, params: any): Promise<any> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return await lastValueFrom(
      this.http.post<any>(url, params).pipe(
        map(response => this.commonService.decryptAndFormatResponse(response)),
        catchError(error => this.commonService.handleApiError(error))
      )
    );
  }

  /**
   * Sends a GET request to the API, then decrypts and formats the response.
   * 
   * @param endpoint - The API endpoint (relative path, without base URL).
   * @returns Promise resolving to the decrypted and formatted API response.
   */
  private async getRequest(endpoint: string): Promise<any> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return await lastValueFrom(
      this.http.get<any>(url).pipe(
        map(response => this.commonService.decryptAndFormatResponse(response)),
        catchError(error => this.commonService.handleApiError(error))
      )
    );
  }

  // -------------------------
  // User API methods
  // -------------------------

  /**
   * Fetches a list of users from the API.
   * 
   * @param params - Filters, pagination, or search parameters.
   * @returns Promise resolving to the list of users.
   */
  async getUsers(params: any): Promise<any> {
    return this.postRequest('users', params);
  }

  /**
   * Adds a new user to the system.
   * 
   * @param params - User details (e.g., name, email, role, password, etc.).
   * @returns Promise resolving to the API response after adding the user.
   */
  async addUser(params: any): Promise<any> {
    return this.postRequest('users/add', params);
  }

  /**
   * Fetches details of a specific user.
   * 
   * @param params - Object containing the `userId` to fetch.
   * @returns Promise resolving to the user's details.
   */
  async getUser(params: any): Promise<any> {
    return this.postRequest('users/get', params);
  }

  /**
   * Updates details of an existing user.
   * 
   * @param params - Updated user details, including the `userId`.
   * @returns Promise resolving to the API response after updating the user.
   */
  async updateUser(params: any): Promise<any> {
    return this.postRequest('users/update', params);
  }

  /**
   * Deletes a specific user.
   * 
   * @param params - Object containing the `userId` to delete.
   * @returns Promise resolving to the API response after deleting the user.
   */
  async deleteUser(params: any): Promise<any> {
    return this.postRequest('users/delete', params);
  }
}
