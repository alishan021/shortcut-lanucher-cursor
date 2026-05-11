import { Component, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Tab } from '../../core/models/tab.model';

@Component({
  selector: 'app-tab-form-modal',
  imports: [ReactiveFormsModule],
  template: `
    @if (open) {
      <div class="fixed inset-0 z-40 bg-slate-900/40" (click)="cancel.emit()"></div>
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <section class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
          <h2 class="text-lg font-semibold text-slate-900">{{ editingTab ? 'Rename tab' : 'Create tab' }}</h2>
          <form class="mt-4 space-y-3" [formGroup]="form" (ngSubmit)="submit()">
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Tab name</span>
              <input formControlName="name" class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-indigo-300 focus:ring-2" />
            </label>
            @if (formError) {
              <p class="text-sm text-rose-600">{{ formError }}</p>
            }
            <div class="mt-5 flex justify-between gap-2">
              @if (editingTab) {
                <button
                  type="button"
                  class="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  (click)="remove.emit(editingTab.id)"
                >
                  Delete
                </button>
              } @else {
                <span></span>
              }
              <div class="flex gap-2">
                <button type="button" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600" (click)="cancel.emit()">Cancel</button>
                <button type="submit" class="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700">
                  {{ editingTab ? 'Save' : 'Create' }}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    }
  `
})
export class TabFormModalComponent implements OnChanges {
  private readonly formBuilder = inject(FormBuilder);

  @Input() open = false;
  @Input() editingTab: Tab | null = null;
  @Input() formError = '';

  @Output() readonly save = new EventEmitter<string>();
  @Output() readonly remove = new EventEmitter<string>();
  @Output() readonly cancel = new EventEmitter<void>();

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(24)]]
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.open) {
      return;
    }

    if (changes['editingTab'] || changes['open']) {
      this.form.reset({
        name: this.editingTab?.name ?? ''
      });
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue().name);
  }
}
