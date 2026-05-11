import { inject, Injectable, signal } from '@angular/core';
import { LocalStorageRepository } from '../repositories/local-storage.repository';
import { LauncherState } from '../repositories/shortcut-repository';

@Injectable({ providedIn: 'root' })
export class LauncherStoreService {
  private readonly repository = inject(LocalStorageRepository);

  readonly state = signal<LauncherState>(this.repository.getState());

  update(nextState: LauncherState): void {
    this.state.set(nextState);
    this.repository.saveState(nextState);
  }
}
