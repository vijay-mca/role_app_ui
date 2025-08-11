import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function patternValidator(pattern: RegExp, errorKey: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
            return null; // Don't validate empty values here
        }
        return pattern.test(control.value) ? null : { [errorKey]: true };
    };
}

export function passwordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value || '';
        console.log('value', value);

        if (!value) {
            return null; // don't validate empty value here; use required separately
        }

        console.log('value', value);
        const minLength = value.length >= 8;
        const hasUpperCase = /[A-Z]/.test(value);
        const hasLowerCase = /[a-z]/.test(value);
        const hasNumber = /\d/.test(value);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

        const passwordValid = minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;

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
