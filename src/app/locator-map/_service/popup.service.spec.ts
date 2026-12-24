import { TestBed } from '@angular/core/testing';
import { Overlay } from 'ol';
import { EntityDetails } from '../../_model/entity-details.model';

import { PopupService } from './popup.service';

describe('PopupService', () => {
  let service: PopupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PopupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('renders names as text and replaces stale distance information', () => {
    const element = document.createElement('div');
    const popup = new Overlay({ element });
    service.setPopup(popup);
    const entity = { id: 4, name: '<img src=x onerror=alert(1)>' } as EntityDetails;
    const marker = { id: 4, lat: 1, long: 2 };
    service.showPopup([2, 1], { ...marker, distance: 1.234 }, entity);
    expect(element.textContent).toContain(entity.name);
    expect(element.querySelectorAll('img').length).toBe(1);
    expect(element.textContent).toContain('Distance: 1.23 km');
    expect(popup.getPosition()).toEqual([2, 1]);

    service.showPopup([3, 4], marker, entity);
    expect(element.textContent).not.toContain('Distance:');
  });
});
