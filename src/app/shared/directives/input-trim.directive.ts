import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
    selector: '[appInputTrim]'
})
export class InputTrimDirective {

    constructor(private el: ElementRef<HTMLInputElement>) { }

    @HostListener('blur')
    onBlur() {
        const value = this.el.nativeElement.value;
        if (value && typeof value === 'string') {
            this.el.nativeElement.value = value.trim();
        }
    }
}
