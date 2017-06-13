import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddGruppehistorikkComponent } from './add-gruppehistorikk.component';

describe('AddGruppehistorikkComponent', () => {
  let component: AddGruppehistorikkComponent;
  let fixture: ComponentFixture<AddGruppehistorikkComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddGruppehistorikkComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddGruppehistorikkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
