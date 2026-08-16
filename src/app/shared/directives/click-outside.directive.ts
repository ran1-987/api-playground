import { Directive, ElementRef, inject, OnDestroy, OnInit, output } from '@angular/core';

/**
 * Emits when a pointer press happens outside the host element
 * or when the Escape key is pressed. Used by dropdowns and popovers.
 */
@Directive({
  selector: '[appClickOutside]',
})
export class ClickOutsideDirective implements OnInit, OnDestroy {
  readonly appClickOutside = output<void>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  ngOnInit(): void {
    document.addEventListener('mousedown', this.onMouseDown);
    document.addEventListener('keydown', this.onEscape);
  }

  ngOnDestroy(): void {
    document.removeEventListener('mousedown', this.onMouseDown);
    document.removeEventListener('keydown', this.onEscape);
  }

  private readonly onMouseDown = (event: Event): void => {
    const host = this.element.nativeElement;
    const target = event.target as Node | null;
    if (target && !host.contains(target)) {
      this.appClickOutside.emit();
    }
  };

  private readonly onEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.appClickOutside.emit();
    }
  };
}
