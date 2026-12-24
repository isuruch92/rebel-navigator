import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationItemComponent } from './location-item.component';
import {MatDialog} from "@angular/material/dialog";

describe('LocationItemComponent', () => {
  let component: LocationItemComponent;
  let fixture: ComponentFixture<LocationItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LocationItemComponent],
      providers: [{provide: MatDialog, useValue: MatDialog},]
    });
    fixture = TestBed.createComponent(LocationItemComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('location', {id: 1, name: 'Entity 1', distance: 0});
    fixture.componentRef.setInput('id', 1);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps both action labels on one line in narrow cards', () => {
    const host: HTMLElement = fixture.nativeElement;
    for (const width of [260, 300, 320]) {
      host.style.width = width + 'px';
      const actions = host.querySelector<HTMLElement>('.card-actions')!;
      expect(actions.scrollWidth).toBeLessThanOrEqual(actions.clientWidth);
      const buttons = actions.querySelectorAll('button');
      expect(buttons.length).toBe(2);
      buttons.forEach(button => {
        expect(getComputedStyle(button).whiteSpace).toBe('nowrap');
        // Measure the label itself, excluding Material's ripple and focus overlay.
        const label = button.querySelector('.mdc-button__label')!;
        const range = document.createRange();
        range.selectNodeContents(label);
        const bounds = range.getBoundingClientRect();
        const buttonBounds = button.getBoundingClientRect();
        expect(bounds.left).toBeGreaterThanOrEqual(buttonBounds.left);
        expect(bounds.right).toBeLessThanOrEqual(buttonBounds.right);
        expect(range.getClientRects().length).toBe(1);
      });
    }
  });
});
