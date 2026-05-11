import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Shortcut } from '../../core/models/shortcut.model';
import { ShortcutCardComponent } from './shortcut-card.component';

@Component({
  selector: 'app-shortcut-grid',
  imports: [ShortcutCardComponent],
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      @for (shortcut of shortcuts; track shortcut.id) {
        <app-shortcut-card
          [shortcut]="shortcut"
          (edit)="edit.emit($event)"
          (remove)="remove.emit($event)"
        />
      }

      <button
        type="button"
        class="h-[5.25rem] w-[5.25rem] rounded-xl bg-white/70 text-3xl font-semibold leading-none text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
        aria-label="Add shortcut"
        (click)="add.emit()"
      >
        +
      </button>
    </div>
  `
})
export class ShortcutGridComponent {
  @Input({ required: true }) shortcuts: Shortcut[] = [];

  @Output() readonly add = new EventEmitter<void>();
  @Output() readonly edit = new EventEmitter<Shortcut>();
  @Output() readonly remove = new EventEmitter<string>();
}
