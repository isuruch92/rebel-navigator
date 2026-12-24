import {fakeAsync, flush, TestBed, tick} from '@angular/core/testing';

import {EntityService} from './entity.service';
import {HttpClientTestingModule, HttpTestingController} from "@angular/common/http/testing";
import {ErrorHandlerService} from "../error-handler/error-handler.service";
import {MatSnackBar, MatSnackBarModule} from "@angular/material/snack-bar";
import {mockEntities as fallbackEntities} from './entity-mock';
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";

describe('EntityService', () => {
  let service: EntityService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, BrowserAnimationsModule, MatSnackBarModule],
      providers: [ErrorHandlerService, MatSnackBar],
    });
    service = TestBed.inject(EntityService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch the entities', fakeAsync(() => {
    const mockEntities = [{id: 1, name: 'Entity 1'}, {id: 2, name: 'Entity 2'}];

    service.entities$.subscribe(entities => {
      expect(entities).toEqual(<any>mockEntities);
    });

    const req = httpTestingController.expectOne(service['baseUrl']);
    expect(req.request.method).toBe('GET');
    req.flush(mockEntities);
    tick();
    flush();
  }));

  it('shares a single entity request between the map and cards', () => {
    const map = jasmine.createSpy('map');
    const cards = jasmine.createSpy('cards');
    service.entities$.subscribe(map);
    service.entities$.subscribe(cards);
    httpTestingController.expectOne(service['baseUrl']).flush([]);
    expect(map).toHaveBeenCalledOnceWith([]);
    expect(cards).toHaveBeenCalledOnceWith([]);
  });

  it('returns bundled entities when the request fails', () => {
    const next = jasmine.createSpy('next');
    service.entities$.subscribe(next);
    const req = httpTestingController.expectOne(service['baseUrl']);
    expect(req.request.method).toBe('GET');
    req.error(new ProgressEvent('error'));
    expect(next).toHaveBeenCalledOnceWith(fallbackEntities);
  });
});
