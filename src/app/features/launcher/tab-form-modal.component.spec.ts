import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabFormModalComponent } from './tab-form-modal.component';

describe('TabFormModalComponent', () => {
  let component: TabFormModalComponent;
  let fixture: ComponentFixture<TabFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabFormModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TabFormModalComponent);
    component = fixture.componentInstance;
    component.open = true;
    fixture.detectChanges();
  });

  it('emits save for valid tab name', () => {
    let emittedName = '';
    component.save.subscribe((value) => {
      emittedName = value;
    });

    component.form.controls.name.setValue('Work');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

    expect(emittedName).toBe('Work');
  });
});
