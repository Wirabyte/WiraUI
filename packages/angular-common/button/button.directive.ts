import { isPlatformServer } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, inject, Input, OnChanges, OnDestroy, PLATFORM_ID, Renderer2 } from '@angular/core';
import { ɵassertSupportedAngular, ɵrippleAt, ɵsize, ɵtoBool, ɵWU_SKIP_VERSION_CHECK, WuConfig, ɵWuStyleLoader } from '@wirabyte/ui/config';
import { ɵbuttonExtras } from './button-class';
import { WU_BUTTON_CSS } from './button.styles';
import { WuButtonSeverity, WuButtonSize, WuButtonVariant } from './button.types';

/**
 * What a render on the server leaves on the button for the directive in the browser, which takes both off again
 * (see `adopt`): the classes it added, and whether loading found the button already disabled.
 */
const SSR_CLASSES = 'data-wu-ssr-classes';
const SSR_BUSY = 'data-wu-ssr-busy';

/**
 * Draws a native `<button>` (or `<a>`) as a wu-button: `<button wuButton label="บันทึก" icon="pi pi-check" class="p-button-sm">`.
 * The `pButton` attribute existing templates use works the same, and so do their classic class names
 * (`p-button-sm`, `p-button-success`, `p-button-text`, `p-button-rounded` …).
 */
@Directive({
  selector: 'button[wuButton], a[wuButton], button[pButton], a[pButton]',
  standalone: true,
  host: { '(pointerdown)': 'press($event)' },
})
export class WuButtonDirective implements OnChanges, AfterViewInit, OnDestroy {
  @Input() label?: string;
  /** Icon class, e.g. `pi pi-check`. */
  @Input() icon?: string;
  @Input() iconPos: 'left' | 'right' | 'top' | 'bottom' = 'left';
  @Input() severity?: WuButtonSeverity;
  @Input() variant?: WuButtonVariant;
  @Input() size?: WuButtonSize;
  @Input() set outlined(v: unknown) { this._outlined = ɵtoBool(v); }
  @Input() set text(v: unknown) { this._text = ɵtoBool(v); }
  @Input() set raised(v: unknown) { this._raised = ɵtoBool(v); }
  @Input() set rounded(v: unknown) { this._rounded = ɵtoBool(v); }
  /** A spinner instead of the icon, and the button cannot be pressed. */
  @Input() set loading(v: unknown) { this._loading = ɵtoBool(v); }
  @Input() badge?: string | number;

  private _outlined = false;
  private _text = false;
  private _raised = false;
  private _rounded = false;
  private _loading = false;
  private applied: string[] = [];
  private iconEl: HTMLElement | null = null;
  private labelEl: HTMLElement | null = null;
  private badgeEl: HTMLElement | null = null;
  private wasDisabled: boolean | null = null;
  private ready = false;
  private readonly el: HTMLButtonElement = inject(ElementRef).nativeElement;
  private readonly renderer = inject(Renderer2);
  private readonly config = inject(WuConfig);
  private readonly onServer = isPlatformServer(inject(PLATFORM_ID));

  constructor() {
    ɵassertSupportedAngular(inject(ɵWU_SKIP_VERSION_CHECK, { optional: true }));
    inject(ɵWuStyleLoader).load('button', WU_BUTTON_CSS);
  }

  ngOnChanges(): void {
    if (this.ready) this.render();
  }

  ngAfterViewInit(): void {
    this.adopt();
    this.ready = true;
    this.render();
  }

  ngOnDestroy(): void {
    this.applied = [];
  }

  /** Host listeners hand over a plain `Event` in newer Angular versions; it is a PointerEvent here. */
  press(event: Event): void {
    if (this.config.ripple && !this.el.hasAttribute('disabled')) ɵrippleAt(this.el, event as PointerEvent);
  }

  /**
   * A page rendered on the server reaches the browser with this directive's work already in the button, while the
   * directive there starts knowing none of it. Take it over: the parts (icon or spinner, label, badge), the classes
   * the server added, and whether it was the server that disabled the button for loading. Without this the first
   * render adds a second set of parts beside the first, and the classes of a state that changes later stay for good.
   */
  private adopt(): void {
    for (const child of Array.from(this.el.children) as HTMLElement[]) {
      const cls = child.classList;
      if (cls.contains('wu-btn-icon') || cls.contains('wu-btn-spinner')) this.iconEl = this.iconEl || child;
      else if (cls.contains('wu-btn-label')) this.labelEl = this.labelEl || child;
      else if (cls.contains('wu-btn-badge')) this.badgeEl = this.badgeEl || child;
    }
    const classes = this.el.getAttribute(SSR_CLASSES);
    if (classes !== null) {
      this.applied = classes.split(' ').filter((k) => !!k);
      this.renderer.removeAttribute(this.el, SSR_CLASSES);
    }
    const busy = this.el.getAttribute(SSR_BUSY);
    if (busy !== null) {
      this.wasDisabled = busy === 'disabled';
      this.renderer.removeAttribute(this.el, SSR_BUSY);
    }
  }

  private render(): void {
    // Classes: ours for every state, plus our equivalents of the classic names already in the class attribute.
    for (const c of this.applied) this.el.classList.remove(c);
    const sev = this.severity === 'warning' ? 'warn' : this.severity;
    const variant = this._outlined ? 'outlined' : this._text ? 'text' : this.variant;
    const size = ɵsize(this.size);
    const c = ['wu-btn', 'p-button', 'p-component'];
    if (sev && sev !== 'primary') c.push('wu-btn-' + sev, 'p-button-' + sev);
    if (variant && variant !== 'solid') c.push('wu-btn-' + variant, 'p-button-' + variant);
    if (size) c.push('wu-btn-' + size, 'p-button-' + size);
    if (this._raised) c.push('wu-btn-raised', 'p-button-raised');
    if (this._rounded) c.push('wu-btn-rounded', 'p-button-rounded');
    if (this._loading) c.push('wu-btn-loading', 'p-button-loading');
    const own = Array.from(this.el.classList).filter((k) => !this.applied.includes(k)).join(' ');
    c.push(...ɵbuttonExtras(own).split(' ').filter((k) => k && !this.el.classList.contains(k)));
    this.applied = c.filter((k) => !this.el.classList.contains(k));
    for (const k of this.applied) this.el.classList.add(k);

    this.renderIcon();
    this.renderLabel();
    this.renderBadge();
    const iconOnly = !this.label && !!(this.icon || this._loading) && !this.ownText();
    this.toggle('wu-btn-icon-only', iconOnly);
    this.toggle('p-button-icon-only', iconOnly);
    this.toggle('p-button-vertical', this.iconPos === 'top' || this.iconPos === 'bottom');

    // Loading blocks presses without losing a disabled state the app set itself.
    if (this._loading) {
      if (this.wasDisabled === null) this.wasDisabled = this.el.hasAttribute('disabled');
      this.renderer.setAttribute(this.el, 'disabled', '');
      this.renderer.setAttribute(this.el, 'aria-busy', 'true');
    } else if (this.wasDisabled !== null) {
      if (!this.wasDisabled) this.renderer.removeAttribute(this.el, 'disabled');
      this.renderer.removeAttribute(this.el, 'aria-busy');
      this.wasDisabled = null;
    }

    if (this.onServer) {
      this.renderer.setAttribute(this.el, SSR_CLASSES, this.applied.join(' '));
      if (this.wasDisabled === null) this.renderer.removeAttribute(this.el, SSR_BUSY);
      else this.renderer.setAttribute(this.el, SSR_BUSY, this.wasDisabled ? 'disabled' : '');
    }
  }

  private renderIcon(): void {
    const want = this._loading || !!this.icon;
    if (!want) {
      this.iconEl?.remove();
      this.iconEl = null;
      return;
    }
    if (!this.iconEl) this.iconEl = this.renderer.createElement('span');
    const icon = this.iconEl as HTMLElement;
    icon.setAttribute('aria-hidden', 'true');
    icon.className = this._loading
      ? 'wu-btn-spinner p-button-loading-icon'
      : `wu-btn-icon p-button-icon p-button-icon-${this.iconPos} ${this.icon}`;
    const after = this.iconPos === 'right' || this.iconPos === 'bottom';
    const behind = !after && this.behind();
    this.order(icon, behind ? -2 : 0);
    if (after || behind) this.el.appendChild(icon);
    else this.el.insertBefore(icon, this.el.firstChild);
  }

  private renderLabel(): void {
    if (!this.label) {
      this.labelEl?.remove();
      this.labelEl = null;
      return;
    }
    if (!this.labelEl) {
      this.labelEl = this.renderer.createElement('span');
      (this.labelEl as HTMLElement).className = 'wu-btn-label p-button-label';
    }
    const label = this.labelEl as HTMLElement;
    label.textContent = this.label;
    const icon = this.iconEl && this.iconEl.parentNode === this.el ? this.iconEl : null;
    const leading = !!icon && this.iconPos !== 'right' && this.iconPos !== 'bottom';
    const behind = leading && this.behind();
    this.order(label, behind ? -1 : 0);
    if (behind) this.el.appendChild(label);
    else if (icon && leading) icon.after(label);
    else if (icon) this.el.insertBefore(label, icon);
    else this.el.appendChild(label);
  }

  private renderBadge(): void {
    const has = this.badge !== undefined && this.badge !== null && this.badge !== '';
    if (!has) {
      this.badgeEl?.remove();
      this.badgeEl = null;
      return;
    }
    if (!this.badgeEl) {
      this.badgeEl = this.renderer.createElement('span');
      (this.badgeEl as HTMLElement).className = 'wu-btn-badge p-badge p-component';
    }
    (this.badgeEl as HTMLElement).textContent = String(this.badge);
    this.el.appendChild(this.badgeEl as HTMLElement);
  }

  /**
   * True on the server when the button has content of the app's own. Angular finds that content again in the browser
   * by its place among the button's children, so nothing may stand in front of it in the HTML: hydration would take
   * a leading icon for the app's first node (NG0500 in dev mode, text that no longer updates in production). The
   * parts that lead then go last, and `order` shows them first; the first render in the browser moves them into place.
   */
  private behind(): boolean {
    return this.onServer && Array.from(this.el.childNodes).some((n) => n !== this.iconEl && n !== this.labelEl && n !== this.badgeEl);
  }

  /** Shows a part before the button's other content (see `behind`), or clears that again with 0. */
  private order(part: HTMLElement, order: number): void {
    if (order) part.setAttribute('style', `order:${order}`);
    else part.removeAttribute('style');
  }

  /** Text the app wrote inside the button, besides what this directive added. */
  private ownText(): boolean {
    return Array.from(this.el.childNodes).some((n) => n !== this.iconEl && n !== this.labelEl && n !== this.badgeEl && !!n.textContent?.trim());
  }

  private toggle(cls: string, on: boolean): void {
    this.el.classList.toggle(cls, on);
  }
}
