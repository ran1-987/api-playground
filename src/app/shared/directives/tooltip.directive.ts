import { Directive, ElementRef, HostListener, inject, input, OnDestroy } from '@angular/core';

/**
 * Minimal accessible tooltip. Shows a fixed-position label above or below
 * the host on hover or keyboard focus, with a short delay.
 */
@Directive({
  selector: '[appTooltip]',
})
export class TooltipDirective implements OnDestroy {
  readonly appTooltip = input<string>('');
  readonly tooltipPosition = input<'top' | 'bottom'>('top');

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private tip: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  @HostListener('mouseenter')
  onEnter(): void {
    this.scheduleShow();
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.hide();
  }

  @HostListener('focusin')
  onFocusIn(): void {
    this.scheduleShow();
  }

  @HostListener('focusout')
  onFocusOut(): void {
    this.hide();
  }

  ngOnDestroy(): void {
    this.hide();
  }

  private scheduleShow(): void {
    this.hide();
    const text = this.appTooltip().trim();
    if (!text) {
      return;
    }
    this.timer = setTimeout(() => this.show(text), 350);
  }

  private show(text: string): void {
    const hostRect = this.element.nativeElement.getBoundingClientRect();
    const tip = document.createElement('div');

    tip.textContent = text;
    tip.setAttribute('role', 'tooltip');
    tip.className = 'app-tooltip';
    tip.style.position = 'fixed';
    tip.style.zIndex = '9999';
    tip.style.maxWidth = '240px';
    tip.style.pointerEvents = 'none';

    document.body.appendChild(tip);

    const tipRect = tip.getBoundingClientRect();
    const position = this.tooltipPosition();
    const x = Math.max(4, Math.min(hostRect.left + hostRect.width / 2 - tipRect.width / 2, window.innerWidth - tipRect.width - 8));
    const y =
      position === 'top'
        ? hostRect.top - tipRect.height - 8
        : hostRect.bottom + 8;

    tip.style.left = `${x}px`;
    tip.style.top = `${Math.max(4, y)}px`;
    this.tip = tip;
  }

  private hide(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.tip?.remove();
    this.tip = null;
  }
}
