import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRestrictionsComponent } from './edit-restrictions.component';

describe('EditRestrictionsComponent', () => {
  let component: EditRestrictionsComponent;
  let fixture: ComponentFixture<EditRestrictionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditRestrictionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditRestrictionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
