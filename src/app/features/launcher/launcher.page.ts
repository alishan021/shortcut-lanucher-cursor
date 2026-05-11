import { Component, computed, inject, signal } from '@angular/core';
import { Shortcut } from '../../core/models/shortcut.model';
import { Tab } from '../../core/models/tab.model';
import { ShortcutPayload, ShortcutService } from '../../core/services/shortcut.service';
import { TabService } from '../../core/services/tab.service';
import { ShortcutGridComponent } from './shortcut-grid.component';
import { TabBarComponent } from './tab-bar.component';
import { ShortcutFormModalComponent } from './shortcut-form-modal.component';
import { TabFormModalComponent } from './tab-form-modal.component';

@Component({
  selector: 'app-launcher-page',
  imports: [
    ShortcutGridComponent,
    TabBarComponent,
    ShortcutFormModalComponent,
    TabFormModalComponent
  ],
  template: `
    <main class="mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <section class="mb-4 rounded-3xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <app-tab-bar
            [tabs]="tabs()"
            [selectedTabId]="selectedTabId()"
            (select)="selectTab($event)"
            (add)="openAddTab()"
            (editTab)="openEditTab($event)"
            (removeTab)="removeTab($event)"
          />
        </div>
      </section>

      <section class="space-y-4 rounded-3xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">

        @if (statusMessage()) {
          <p class="rounded-xl bg-indigo-50 px-3 py-2 text-sm text-indigo-700">{{ statusMessage() }}</p>
        }

        <app-shortcut-grid
          [shortcuts]="activeShortcuts()"
          (add)="openAddShortcut()"
          (edit)="openEditShortcut($event)"
          (remove)="removeShortcut($event)"
        />
      </section>
    </main>

    <app-shortcut-form-modal
      [open]="shortcutModalOpen()"
      [tabs]="tabs()"
      [selectedTabId]="selectedTabId()"
      [editingShortcut]="editingShortcut()"
      [formError]="formError()"
      (save)="saveShortcut($event)"
      (cancel)="closeModals()"
    />

    <app-tab-form-modal
      [open]="tabModalOpen()"
      [editingTab]="editingTab()"
      [formError]="formError()"
      (save)="saveTab($event)"
      (remove)="removeTab($event)"
      (cancel)="closeModals()"
    />
  `
})
export class LauncherPage {
  private readonly tabService = inject(TabService);
  private readonly shortcutService = inject(ShortcutService);

  readonly tabs = this.tabService.tabs;

  readonly selectedTabId = signal('');
  readonly shortcutModalOpen = signal(false);
  readonly tabModalOpen = signal(false);
  readonly editingShortcut = signal<Shortcut | null>(null);
  readonly editingTab = signal<Tab | null>(null);
  readonly formError = signal('');
  readonly statusMessage = signal('');

  readonly activeShortcuts = computed(() => {
    const tabId = this.selectedTabId();
    if (!tabId) {
      return [];
    }
    return this.shortcutService.shortcutsByTab(tabId);
  });

  readonly activeTabName = computed(() => {
    const currentId = this.selectedTabId();
    return this.tabs().find((tab) => tab.id === currentId)?.name ?? '';
  });
  constructor() {
    this.ensureSelectedTab();
  }

  protected selectTab(tabId: string): void {
    this.selectedTabId.set(tabId);
    this.statusMessage.set('');
  }

  protected openAddShortcut(): void {
    this.formError.set('');
    this.editingShortcut.set(null);
    this.shortcutModalOpen.set(true);
  }

  protected openEditShortcut(shortcut: Shortcut): void {
    this.formError.set('');
    this.editingShortcut.set(shortcut);
    this.shortcutModalOpen.set(true);
  }

  protected saveShortcut(payload: ShortcutPayload): void {
    try {
      if (this.editingShortcut()) {
        this.shortcutService.updateShortcut(this.editingShortcut()!.id, payload);
        this.statusMessage.set('Shortcut updated.');
      } else {
        this.shortcutService.addShortcut(payload);
        this.statusMessage.set('Shortcut added.');
      }
      this.selectedTabId.set(payload.tabId);
      this.closeModals();
    } catch (error) {
      this.formError.set(this.getErrorMessage(error));
    }
  }

  protected removeShortcut(shortcutId: string): void {
    this.shortcutService.deleteShortcut(shortcutId);
    this.statusMessage.set('Shortcut removed.');
  }

  protected openAddTab(): void {
    this.formError.set('');
    this.editingTab.set(null);
    this.tabModalOpen.set(true);
  }

  protected openEditTab(tabId?: string): void {
    const targetTabId = tabId ?? this.selectedTabId();
    const tab = this.tabs().find((item) => item.id === targetTabId);
    if (!tab) {
      return;
    }
    this.formError.set('');
    this.editingTab.set(tab);
    this.tabModalOpen.set(true);
  }

  protected saveTab(name: string): void {
    try {
      const existing = this.editingTab();
      if (existing) {
        this.tabService.renameTab(existing.id, name);
        this.statusMessage.set('Tab renamed.');
      } else {
        this.tabService.addTab(name);
        this.statusMessage.set('Tab created.');
      }
      this.ensureSelectedTab();
      this.closeModals();
    } catch (error) {
      this.formError.set(this.getErrorMessage(error));
    }
  }

  protected removeTab(tabId: string): void {
    try {
      this.tabService.deleteTab(tabId);
      this.statusMessage.set('Tab removed.');
      this.ensureSelectedTab();
      this.closeModals();
    } catch (error) {
      this.formError.set(this.getErrorMessage(error));
    }
  }

  protected closeModals(): void {
    this.shortcutModalOpen.set(false);
    this.tabModalOpen.set(false);
    this.editingShortcut.set(null);
    this.editingTab.set(null);
    this.formError.set('');
  }

  private ensureSelectedTab(): void {
    if (!this.tabs().length) {
      this.selectedTabId.set('');
      return;
    }
    const currentSelectedTab = this.tabs().some((tab) => tab.id === this.selectedTabId());
    if (!currentSelectedTab) {
      this.selectedTabId.set(this.tabs()[0].id);
    }
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    return 'Something went wrong. Please try again.';
  }
}
