import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { Shortcut } from '../../core/models/shortcut.model';

@Component({
  selector: 'app-shortcut-card',
  template: `
    <article
      class="group relative h-[5.25rem] w-[5.25rem] rounded-xl bg-white p-2 transition duration-150 hover:scale-[1.03] hover:bg-slate-50"
      (contextmenu)="openContextMenu($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="clearLongPress()"
      (pointerleave)="clearLongPress()"
      (pointercancel)="clearLongPress()"
    >
      <button
        type="button"
        class="absolute right-1 top-1 z-10 rounded-md p-0.5 text-slate-500 opacity-0 transition group-hover:opacity-100 hover:bg-slate-100 hover:text-slate-800"
        (click)="toggleInlineMenu($event)"
        aria-label="Shortcut actions"
      >
        ⋮
      </button>
      <a
        [href]="shortcut.url"
        target="_blank"
        rel="noopener noreferrer"
        class="flex h-full flex-col justify-center pt-1"
      >
        <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100">
          <img
            [src]="resolvedIconUrl"
            [alt]="shortcut.name"
            class="h-8 w-8 rounded-md object-cover"
            (error)="useFallbackIcon()"
          />
        </div>
        <h3 class="mt-1 truncate text-center text-[11px] font-semibold leading-tight text-slate-800">{{ shortcut.name }}</h3>
      </a>

      @if (menuOpen) {
        <div
          class="fixed z-50 min-w-36 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
          [style.left.px]="menuX"
          [style.top.px]="menuY"
          (click)="$event.stopPropagation()"
        >
          <button
            type="button"
            class="block w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
            (click)="onEdit()"
          >
            Edit
          </button>
          <button
            type="button"
            class="block w-full rounded-md px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
            (click)="onRemove()"
          >
            Remove
          </button>
        </div>
      }
    </article>
  `
})
export class ShortcutCardComponent {
  @Input({ required: true }) shortcut!: Shortcut;
  @Output() readonly edit = new EventEmitter<Shortcut>();
  @Output() readonly remove = new EventEmitter<string>();

  protected resolvedIconUrl = '';
  protected menuOpen = false;
  protected menuX = 0;
  protected menuY = 0;
  private longPressTimeout?: number;

  ngOnChanges(): void {
    this.resolvedIconUrl = this.shortcut.iconUrl || this.faviconFor(this.shortcut.url);
  }

  @HostListener('document:click')
  protected closeMenuOnOutsideClick(): void {
    this.menuOpen = false;
  }

  @HostListener('document:keydown.escape')
  protected closeMenuOnEscape(): void {
    this.menuOpen = false;
  }

  protected useFallbackIcon(): void {
    this.resolvedIconUrl = this.faviconFor(this.shortcut.url);
  }

  protected toggleInlineMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.menuOpen) {
      this.menuOpen = false;
      return;
    }

    this.openAt(event.clientX, event.clientY);
  }

  protected openContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.openAt(event.clientX, event.clientY);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      return;
    }
    this.clearLongPress();
    this.longPressTimeout = window.setTimeout(() => {
      this.openAt(event.clientX, event.clientY);
    }, 450);
  }

  protected clearLongPress(): void {
    if (!this.longPressTimeout) {
      return;
    }
    window.clearTimeout(this.longPressTimeout);
    this.longPressTimeout = undefined;
  }

  protected onEdit(): void {
    this.menuOpen = false;
    this.edit.emit(this.shortcut);
  }

  protected onRemove(): void {
    this.menuOpen = false;
    this.remove.emit(this.shortcut.id);
  }

  private faviconFor(url: string): string {
    try {
      const parsedUrl = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=128`;
    } catch {
      return 'https://www.google.com/s2/favicons?domain=example.com&sz=128';
    }
  }

  private openAt(clientX: number, clientY: number): void {
    const menuWidth = 152;
    const menuHeight = 96;
    const padding = 8;

    this.menuX = Math.min(clientX, window.innerWidth - menuWidth - padding);
    this.menuY = Math.min(clientY, window.innerHeight - menuHeight - padding);
    this.menuOpen = true;
  }
}
