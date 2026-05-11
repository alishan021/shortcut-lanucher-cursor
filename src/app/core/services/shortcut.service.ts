import { computed, inject, Injectable } from '@angular/core';
import { Shortcut } from '../models/shortcut.model';
import { LauncherState } from '../repositories/shortcut-repository';
import { LauncherStoreService } from './launcher-store.service';

export interface ShortcutPayload {
  tabId: string;
  name: string;
  url: string;
  iconUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ShortcutService {
  private readonly store = inject(LauncherStoreService);
  private readonly state = this.store.state;

  readonly tabs = computed(() => this.state().tabs);
  readonly shortcuts = computed(() => this.state().shortcuts);

  shortcutsByTab(tabId: string): Shortcut[] {
    return this.shortcuts().filter((shortcut) => shortcut.tabId === tabId);
  }

  addShortcut(payload: ShortcutPayload): void {
    const shortcut: Shortcut = {
      id: crypto.randomUUID(),
      tabId: payload.tabId,
      name: payload.name.trim(),
      url: this.normalizeUrl(payload.url),
      iconUrl: payload.iconUrl?.trim() || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.validate(shortcut);

    this.updateState({
      ...this.state(),
      shortcuts: [...this.state().shortcuts, shortcut]
    });
  }

  updateShortcut(shortcutId: string, payload: ShortcutPayload): void {
    const existing = this.state().shortcuts.find((shortcut) => shortcut.id === shortcutId);
    if (!existing) {
      return;
    }

    const updated: Shortcut = {
      ...existing,
      tabId: payload.tabId,
      name: payload.name.trim(),
      url: this.normalizeUrl(payload.url),
      iconUrl: payload.iconUrl?.trim() || undefined,
      updatedAt: new Date().toISOString()
    };

    this.validate(updated);

    this.updateState({
      ...this.state(),
      shortcuts: this.state().shortcuts.map((shortcut) =>
        shortcut.id === shortcutId ? updated : shortcut
      )
    });
  }

  deleteShortcut(shortcutId: string): void {
    this.updateState({
      ...this.state(),
      shortcuts: this.state().shortcuts.filter((shortcut) => shortcut.id !== shortcutId)
    });
  }

  private validate(shortcut: Shortcut): void {
    if (!shortcut.name) {
      throw new Error('Shortcut name is required.');
    }

    if (!this.state().tabs.some((tab) => tab.id === shortcut.tabId)) {
      throw new Error('Choose a valid tab.');
    }

    try {
      new URL(shortcut.url);
    } catch {
      throw new Error('Please enter a valid URL.');
    }
  }

  private normalizeUrl(rawUrl: string): string {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return '';
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `https://${trimmed}`;
  }

  private updateState(nextState: LauncherState): void {
    this.store.update(nextState);
  }
}
