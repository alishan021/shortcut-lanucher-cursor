import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { NgClass } from '@angular/common';
import { Tab } from '../../core/models/tab.model';

@Component({
  selector: 'app-tab-bar',
  imports: [NgClass],
  template: `
    <div class="flex flex-wrap items-center gap-2">
      @for (tab of tabs; track tab.id) {
        <div
          class="group relative"
          (contextmenu)="openContextMenu($event, tab.id)"
          (pointerdown)="onPointerDown($event, tab.id)"
          (pointerup)="clearLongPress()"
          (pointerleave)="clearLongPress()"
          (pointercancel)="clearLongPress()"
        >
          <button
            type="button"
            class="rounded-full border px-4 py-2 pr-7 text-sm font-medium transition"
            [ngClass]="
              tab.id === selectedTabId
                ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
            "
            (click)="select.emit(tab.id)"
          >
            {{ tab.name }}
          </button>
          <button
            type="button"
            class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-xs opacity-0 transition group-hover:opacity-100"
            [ngClass]="tab.id === selectedTabId ? 'text-white/90 hover:bg-white/20' : 'text-slate-500 hover:bg-slate-100'"
            aria-label="Tab actions"
            (click)="toggleInlineMenu($event, tab.id)"
          >
            ⋮
          </button>
        </div>
      }

      <button
        type="button"
        class="rounded-full border border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-indigo-400 hover:text-indigo-700"
        (click)="add.emit()"
      >
        + Tab
      </button>
    </div>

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
          (click)="onRename()"
        >
          Rename
        </button>
        <button
          type="button"
          class="block w-full rounded-md px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
          (click)="onDelete()"
        >
          Delete
        </button>
      </div>
    }
  `
})
export class TabBarComponent {
  @Input({ required: true }) tabs: Tab[] = [];
  @Input({ required: true }) selectedTabId = '';

  @Output() readonly select = new EventEmitter<string>();
  @Output() readonly add = new EventEmitter<void>();
  @Output() readonly editTab = new EventEmitter<string>();
  @Output() readonly removeTab = new EventEmitter<string>();

  protected menuOpen = false;
  protected menuX = 0;
  protected menuY = 0;
  private activeMenuTabId = '';
  private longPressTimeout?: number;

  @HostListener('document:click')
  protected closeMenuOnOutsideClick(): void {
    this.menuOpen = false;
  }

  @HostListener('document:keydown.escape')
  protected closeMenuOnEscape(): void {
    this.menuOpen = false;
  }

  protected toggleInlineMenu(event: MouseEvent, tabId: string): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.menuOpen && this.activeMenuTabId === tabId) {
      this.menuOpen = false;
      return;
    }

    this.openAt(event.clientX, event.clientY, tabId);
  }

  protected openContextMenu(event: MouseEvent, tabId: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.openAt(event.clientX, event.clientY, tabId);
  }

  protected onPointerDown(event: PointerEvent, tabId: string): void {
    if (event.pointerType === 'mouse') {
      return;
    }
    this.clearLongPress();
    this.longPressTimeout = window.setTimeout(() => {
      this.openAt(event.clientX, event.clientY, tabId);
    }, 450);
  }

  protected clearLongPress(): void {
    if (!this.longPressTimeout) {
      return;
    }
    window.clearTimeout(this.longPressTimeout);
    this.longPressTimeout = undefined;
  }

  protected onRename(): void {
    this.menuOpen = false;
    if (this.activeMenuTabId) {
      this.editTab.emit(this.activeMenuTabId);
    }
  }

  protected onDelete(): void {
    this.menuOpen = false;
    if (this.activeMenuTabId) {
      this.removeTab.emit(this.activeMenuTabId);
    }
  }

  private openAt(clientX: number, clientY: number, tabId: string): void {
    const menuWidth = 152;
    const menuHeight = 96;
    const padding = 8;

    this.activeMenuTabId = tabId;
    this.menuX = Math.min(clientX, window.innerWidth - menuWidth - padding);
    this.menuY = Math.min(clientY, window.innerHeight - menuHeight - padding);
    this.menuOpen = true;
  }
}
