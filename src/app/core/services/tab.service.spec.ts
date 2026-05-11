import { TestBed } from '@angular/core/testing';
import { TabService } from './tab.service';
import { LauncherStoreService } from './launcher-store.service';
import { ShortcutRepository, LauncherState } from '../repositories/shortcut-repository';
import { LocalStorageRepository } from '../repositories/local-storage.repository';

class InMemoryRepository extends ShortcutRepository {
  state: LauncherState = {
    tabs: [{ id: 'initial-tab', name: 'Initial', createdAt: '2026-01-01' }],
    shortcuts: []
  };

  getState(): LauncherState {
    return this.state;
  }

  saveState(state: LauncherState): void {
    this.state = state;
  }
}

describe('TabService', () => {
  let service: TabService;
  let repository: InMemoryRepository;

  beforeEach(() => {
    repository = new InMemoryRepository();
    TestBed.configureTestingModule({
      providers: [
        TabService,
        LauncherStoreService,
        { provide: LocalStorageRepository, useValue: repository }
      ]
    });
    service = TestBed.inject(TabService);
  });

  it('adds a new tab', () => {
    service.addTab('AI');
    expect(service.tabs().some((tab) => tab.name === 'AI')).toBe(true);
  });

  it('prevents duplicate tab names', () => {
    expect(() => service.addTab('initial')).toThrowError('Tab name already exists.');
  });

  it('deletes a tab when empty', () => {
    const tabId = service.tabs()[0].id;
    service.deleteTab(tabId);
    expect(service.tabs().length).toBe(0);
  });
});
