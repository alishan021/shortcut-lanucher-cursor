import { TestBed } from '@angular/core/testing';
import { ShortcutService } from './shortcut.service';
import { LauncherStoreService } from './launcher-store.service';
import { ShortcutRepository, LauncherState } from '../repositories/shortcut-repository';
import { LocalStorageRepository } from '../repositories/local-storage.repository';

class InMemoryRepository extends ShortcutRepository {
  state: LauncherState = {
    tabs: [{ id: 'tab-ai', name: 'AI', createdAt: '2026-01-01' }],
    shortcuts: []
  };

  getState(): LauncherState {
    return this.state;
  }

  saveState(state: LauncherState): void {
    this.state = state;
  }
}

describe('ShortcutService', () => {
  let service: ShortcutService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ShortcutService,
        LauncherStoreService,
        { provide: LocalStorageRepository, useClass: InMemoryRepository }
      ]
    });
    service = TestBed.inject(ShortcutService);
  });

  it('adds shortcuts and normalizes URL protocol', () => {
    service.addShortcut({
      name: 'ChatGPT',
      url: 'chatgpt.com',
      tabId: 'tab-ai'
    });

    expect(service.shortcuts().length).toBe(1);
    expect(service.shortcuts()[0].url).toBe('https://chatgpt.com');
  });

  it('updates shortcuts', () => {
    service.addShortcut({
      name: 'Gemini',
      url: 'https://gemini.google.com',
      tabId: 'tab-ai'
    });
    const shortcutId = service.shortcuts()[0].id;

    service.updateShortcut(shortcutId, {
      name: 'Gemini Pro',
      url: 'gemini.google.com',
      tabId: 'tab-ai'
    });

    expect(service.shortcuts()[0].name).toBe('Gemini Pro');
  });

  it('rejects invalid URL input', () => {
    expect(() =>
      service.addShortcut({
        name: 'Invalid',
        url: '://bad-url',
        tabId: 'tab-ai'
      })
    ).toThrowError('Please enter a valid URL.');
  });
});
