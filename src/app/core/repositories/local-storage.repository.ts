import { Injectable } from '@angular/core';
import { ShortcutRepository, LauncherState } from './shortcut-repository';

const STORAGE_KEY = 'shortcut-launcher-state-v1';

const defaultState: LauncherState = {
  tabs: [
    { id: 'social', name: 'Social Media', createdAt: new Date().toISOString() },
    { id: 'ai', name: 'AI', createdAt: new Date().toISOString() }
  ],
  shortcuts: [
    {
      id: 'x-shortcut',
      tabId: 'social',
      name: 'X',
      url: 'https://x.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'instagram-shortcut',
      tabId: 'social',
      name: 'Instagram',
      url: 'https://instagram.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'telegram-shortcut',
      tabId: 'social',
      name: 'Telegram',
      url: 'https://web.telegram.org',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'chatgpt-shortcut',
      tabId: 'ai',
      name: 'ChatGPT',
      url: 'https://chatgpt.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'gemini-shortcut',
      tabId: 'ai',
      name: 'Gemini',
      url: 'https://gemini.google.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'claude-shortcut',
      tabId: 'ai',
      name: 'Claude',
      url: 'https://claude.ai',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]
};

@Injectable({ providedIn: 'root' })
export class LocalStorageRepository extends ShortcutRepository {
  getState(): LauncherState {
    if (typeof window === 'undefined') {
      return defaultState;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      this.saveState(defaultState);
      return defaultState;
    }

    try {
      const parsed = JSON.parse(raw) as LauncherState;
      if (!Array.isArray(parsed.tabs) || !Array.isArray(parsed.shortcuts)) {
        return defaultState;
      }
      return parsed;
    } catch {
      return defaultState;
    }
  }

  saveState(state: LauncherState): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}
