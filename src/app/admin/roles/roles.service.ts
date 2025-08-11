import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, lastValueFrom, map } from "rxjs";
import { environment } from "../../../environments/environment.development";
import { CommonService } from "../../core/common.service";
import { EncryptionService } from "../../core/encryption.service";

@Injectable({ providedIn: 'root' })
export class RolesService {
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    private encryptionService: EncryptionService
  ) { }

  /**
   * Sends a POST request without headers or encryption, decrypts the response,
   * and formats it uniformly using CommonService.
   * 
   * @param endpoint - API endpoint (relative to `environment.apiUrl`).
   * @param params - Request body parameters.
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
   * Sends a GET request without headers or encryption, decrypts the response,
   * and formats it uniformly using CommonService.
   * 
   * @param endpoint - API endpoint (relative to `environment.apiUrl`).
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

  /**
   * Fetches all roles from the API based on provided parameters.
   * 
   * @param params - Request body containing filters, pagination, or sorting options.
   * @returns Promise resolving to the list of roles.
   */
  async getAllRoles(params: any): Promise<any> {
    return this.postRequest('roles', params);
  }

  /**
   * Retrieves roles for dropdown selection.
   * 
   * @returns Promise resolving to the roles dropdown data.
   */
  async getRolesDropdown(): Promise<any> {
    return this.getRequest('roles/dropdown');
  }

  /**
   * Retrieves modules for dropdown selection.
   * 
   * @returns Promise resolving to the modules dropdown data.
   */
  async getModulesDropdown(): Promise<any> {
    return this.getRequest('modules/dropdown');
  }

  /**
   * Adds a new role to the system.
   * 
   * @param params - Request body containing role details such as:
   *  - `name`: string (Role name)
   *  - `description`: string (Optional role description)
   *  - `modules`: string[] (Array of assigned module IDs)
   * @returns Promise resolving to the add role operation result.
   */
  async addRole(params: any): Promise<any> {
    return this.postRequest('roles/add', params);
  }

  /**
   * Retrieves details of a specific role.
   * 
   * @param params - Request body containing:
   *  - `id`: number (Role ID to fetch)
   * @returns Promise resolving to the role details.
   */
  async getRole(params: any): Promise<any> {
    return this.postRequest('roles/get', params);
  }

  /**
   * Updates an existing role.
   * 
   * @param params - Request body containing updated role data such as:
   *  - `id`: number (Role ID)
   *  - `name`: string (Updated role name)
   *  - `description`: string (Optional updated description)
   *  - `modules`: string[] (Updated assigned module IDs)
   * @returns Promise resolving to the update operation result.
   */
  async updateRole(params: any): Promise<any> {
    return this.postRequest('roles/update', params);
  }

  /**
   * Deletes a role from the system.
   * 
   * @param params - Request body containing:
   *  - `id`: number (Role ID to delete)
   * @returns Promise resolving to the delete operation result.
   */
  async deleteRole(params: any): Promise<any> {
    return this.postRequest('roles/delete', params);
  }
}