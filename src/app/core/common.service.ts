import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EncryptionService } from './encryption.service';
import { MessageEnum } from '../shared/enum/message.enum';
import { ActivatedRoute } from '@angular/router';
import { catchError, lastValueFrom, map, of } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class CommonService {
    /**
     * Array to store user modules with `id`, `name`, and `routeSlug`.
     * This can be used for navigation and permission-based route handling.
     */
    routes: { id: number; name: string; routeSlug: string }[] = [];

    isAdmin: boolean = false;

    /**
     * Stores the current active module ID.
     * Can be used for context-sensitive logic across the app.
     */
    moduleId: number = 0;

    constructor(
        private snackBar: MatSnackBar,
        private http: HttpClient,
        private encryptionService: EncryptionService,
        private route: ActivatedRoute
    ) { }

    /**
     * Displays a success snackbar message.
     *
     * @param message - Message text to display in the snackbar.
     */
    showSuccess(message: string): void {
        this.snackBar.open(message, 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
        });
    }

    /**
     * Displays a warning snackbar message.
     *
     * @param message - Message text to display in the snackbar.
     */
    showWarning(message: string): void {
        this.snackBar.open(message, 'Close', {
            duration: 3000,
            panelClass: ['warning-snackbar']
        });
    }

    /**
     * Displays an error snackbar message.
     *
     * @param message - Message text to display in the snackbar.
     */
    showError(message: string): void {
        this.snackBar.open(message, 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
        });
    }

    /**
     * Fetches the logged-in user's modules from the backend, decrypts the response,
     * and stores them in the `routes` property for later use.
     *
     * @returns Promise<any> - Resolves to the array of module objects from the backend, or `undefined` if failed.
     */
    async getUserModules(): Promise<any> {
        try {
            const resModules = await lastValueFrom(
                this.http.get<any>(`${environment.apiUrl}/users/modules`)
                    .pipe(catchError(error => this.handleApiError(error)))
            );

            if (resModules) {
                const decryptedData = this.encryptionService.decrypt(resModules.data, resModules.iv);
                const { status, statusCode, message, data } = JSON.parse(decryptedData);

                if (statusCode === 200 && status === 'success') {
                    this.routes = data.modules?.map((module: any) => ({
                        id: module.id,
                        name: module.name,
                        routeSlug: module.routeSlug
                    })) || [];

                    return data.modules;
                } else {
                    this.showError(message || MessageEnum.INTERNAL_SERVER_ERROR);
                }
            }
        } catch {
            this.showError(MessageEnum.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Retrieves the first path segment from the currently activated route.
     * Example: `/admin/dashboard` → `"admin"`.
     *
     * @returns string - The first path segment, or an empty string if unavailable.
     */
    getPathPrefix(): string {
        let root = this.route.root;
        if (root && root.firstChild) {
            return root.firstChild.snapshot.url[0]?.path || '';
        }
        return '';
    }

    /**
     * Handles API errors by decrypting encrypted error responses (if present) and returning a formatted observable.
     * This is meant to be used inside `catchError` in HTTP calls.
     *
     * @param error - The error object from the HTTP request.
     * @returns Observable<any> - A standardized error object wrapped in an Observable.
     */
    handleApiError(error: any) {
        if (error.error?.data && error.error?.iv) {
            const decrypted = this.encryptionService.decrypt(error.error?.data, error.error?.iv);
            const parsed = JSON.parse(decrypted);

            return of({
                status: parsed.status || 'error',
                statusCode: parsed.statusCode || 500,
                message: parsed.message || '',
                data: parsed.data,
                error: parsed.error || null,
            });
        }

        return of({
            status: error.status,
            statusCode: error.statusText,
            message: error.error?.message || '',
            data: error.error?.data,
            iv: error.error?.iv
        });
    }

    /**
     * Fetches the currently logged-in user's profile from the backend.
     * Decrypts the response if encrypted.
     *
     * @returns Promise<any> - Standardized and decrypted user profile response.
     */
    async getLoggedInUser(): Promise<any> {
        return await lastValueFrom(
            this.http.get<any>(`${environment.apiUrl}/profile`).pipe(
                map(response => this.decryptAndFormatResponse(response)),
                catchError(error => this.handleApiError(error))
            )
        );
    }

    /**
     * Decrypts an API response if it is encrypted, parses it into JSON, and
     * formats it into a standardized response object.
     *
     * @param response - The raw API response (possibly encrypted).
     * @returns object - A standardized API response with `status`, `statusCode`, `message`, `data`, and `error`.
     */
    decryptAndFormatResponse(response: any) {
        try {
            if (response?.data && response?.iv) {
                const decrypted = this.encryptionService.decrypt(response.data, response.iv);
                const parsed = JSON.parse(decrypted);

                return {
                    status: parsed.status || 'error',
                    statusCode: parsed.statusCode || 500,
                    message: parsed.message || '',
                    data: parsed.data,
                    error: parsed.error || null,
                };
            }

            return {
                status: response.status || 'error',
                statusCode: response.statusCode || 500,
                message: response.message || '',
                data: response.data,
                error: response.error || null,
            };
        } catch {
            return {
                status: 'error',
                statusCode: 500,
                message: 'Failed to decrypt or parse response',
                data: null,
                error: response,
            };
        }
    }
}
