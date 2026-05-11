import { Shortcut } from '../models/shortcut.model';
import { Tab } from '../models/tab.model';

export interface LauncherState {
  tabs: Tab[];
  shortcuts: Shortcut[];
}

export abstract class ShortcutRepository {
  abstract getState(): LauncherState;
  abstract saveState(state: LauncherState): void;
}
