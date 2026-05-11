import { computed, inject, Injectable } from '@angular/core';
import { Tab } from '../models/tab.model';
import { LauncherStoreService } from './launcher-store.service';

@Injectable({ providedIn: 'root' })
export class TabService {
  private readonly store = inject(LauncherStoreService);
  private readonly state = this.store.state;

  readonly tabs = computed(() => this.state().tabs);

  addTab(name: string): void {
    const normalizedName = name.trim();
    if (!normalizedName) {
      throw new Error('Tab name is required.');
    }
    if (this.hasDuplicateName(normalizedName)) {
      throw new Error('Tab name already exists.');
    }

    const tab: Tab = {
      id: crypto.randomUUID(),
      name: normalizedName,
      createdAt: new Date().toISOString()
    };

    this.updateState({
      ...this.state(),
      tabs: [...this.state().tabs, tab]
    });
  }

  renameTab(tabId: string, name: string): void {
    const normalizedName = name.trim();
    if (!normalizedName) {
      throw new Error('Tab name is required.');
    }
    if (this.hasDuplicateName(normalizedName, tabId)) {
      throw new Error('Tab name already exists.');
    }

    this.updateState({
      ...this.state(),
      tabs: this.state().tabs.map((tab) =>
        tab.id === tabId ? { ...tab, name: normalizedName } : tab
      )
    });
  }

  deleteTab(tabId: string): void {
    const hasShortcuts = this.state().shortcuts.some((shortcut) => shortcut.tabId === tabId);
    if (hasShortcuts) {
      throw new Error('Move or remove shortcuts before deleting this tab.');
    }

    this.updateState({
      ...this.state(),
      tabs: this.state().tabs.filter((tab) => tab.id !== tabId)
    });
  }

  getState() {
    return this.state();
  }

  private hasDuplicateName(name: string, currentTabId?: string): boolean {
    return this.state().tabs.some(
      (tab) => tab.id !== currentTabId && tab.name.toLowerCase() === name.toLowerCase()
    );
  }

  private updateState(nextState: ReturnType<TabService['getState']>): void {
    this.store.update(nextState);
  }
}
