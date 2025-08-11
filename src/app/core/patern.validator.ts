import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Creates a validator function that checks if the control's value matches a given regex pattern.
 * @param pattern - The regular expression to test the control's value against.
 * @param errorKey - The key to use in the returned error object if validation fails.
 * @returns A ValidatorFn that returns null if valid, or an error object with the specified key if invalid.
 */
export function patternValidator(pattern: RegExp, errorKey: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
            // If the control is empty, do not validate here (use Validators.required separately if needed)
            return null;
        }
        // Return null if pattern matches; otherwise, return error object
        return pattern.test(control.value) ? null : { [errorKey]: true };
    };
}

/**
 * Validator function to enforce strong password rules:
 * - Minimum length of 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one numeric digit
 * - At least one special character (e.g., !@#$%^&*(),.?":{}|<>)
 *
 * @returns A ValidatorFn that returns null if password is strong, or an error object detailing which checks failed.
 */
export function passwordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value || '';

        // Skip validation if the control is empty (handle required separately)
        if (!value) {
            return null;
        }

        // Validate each password requirement
        const minLength = value.length >= 8;
        const hasUpperCase = /[A-Z]/.test(value);
        const hasLowerCase = /[a-z]/.test(value);
        const hasNumber = /\d/.test(value);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

        // Password is valid only if all conditions are met
        const passwordValid = minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;

        // If valid, return null; otherwise, return detailed error object
        return passwordValid ? null : {
            passwordStrength: {
                minLength: minLength,
                hasUpperCase: hasUpperCase,
                hasLowerCase: hasLowerCase,
                hasNumber: hasNumber,
                hasSpecialChar: hasSpecialChar
            }
        };
    };
}
