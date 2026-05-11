import { Component, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Tab } from '../../core/models/tab.model';
import { Shortcut } from '../../core/models/shortcut.model';
import { ShortcutPayload } from '../../core/services/shortcut.service';

@Component({
  selector: 'app-shortcut-form-modal',
  imports: [ReactiveFormsModule],
  template: `
    @if (open) {
      <div class="fixed inset-0 z-40 bg-slate-900/40" (click)="cancel.emit()"></div>
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <section class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h2 class="text-lg font-semibold text-slate-900">
            {{ editingShortcut ? 'Edit shortcut' : 'Add shortcut' }}
          </h2>
          <form class="mt-4 space-y-3" [formGroup]="form" (ngSubmit)="submit()">
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Name</span>
              <input formControlName="name" class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-indigo-300 focus:ring-2" />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">URL</span>
              <input formControlName="url" class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-indigo-300 focus:ring-2" placeholder="https://example.com" />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Icon URL (optional)</span>
              <input formControlName="iconUrl" class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-indigo-300 focus:ring-2" placeholder="https://..." />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Tab</span>
              <select formControlName="tabId" class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-indigo-300 focus:ring-2">
                @for (tab of tabs; track tab.id) {
                  <option [value]="tab.id">{{ tab.name }}</option>
                }
              </select>
            </label>
            @if (formError) {
              <p class="text-sm text-rose-600">{{ formError }}</p>
            }
            <div class="mt-5 flex justify-end gap-2">
              <button type="button" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600" (click)="cancel.emit()">Cancel</button>
              <button type="submit" class="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700">
                {{ editingShortcut ? 'Save changes' : 'Add shortcut' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    }
  `
})
export class ShortcutFormModalComponent implements OnChanges {
  private readonly formBuilder = inject(FormBuilder);

  @Input() open = false;
  @Input() tabs: Tab[] = [];
  @Input() selectedTabId = '';
  @Input() editingShortcut: Shortcut | null = null;
  @Input() formError = '';

  @Output() readonly save = new EventEmitter<ShortcutPayload>();
  @Output() readonly cancel = new EventEmitter<void>();

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    url: ['', [Validators.required]],
    iconUrl: [''],
    tabId: ['', [Validators.required]]
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.open) {
      return;
    }

    if (changes['editingShortcut'] || changes['selectedTabId'] || changes['open']) {
      const tabId = this.editingShortcut?.tabId ?? this.selectedTabId;
      this.form.reset({
        name: this.editingShortcut?.name ?? '',
        url: this.editingShortcut?.url ?? '',
        iconUrl: this.editingShortcut?.iconUrl ?? '',
        tabId
      });
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.form.getRawValue();
    this.save.emit({
      name: payload.name,
      url: payload.url,
      iconUrl: payload.iconUrl,
      tabId: payload.tabId
    });
  }
}
