import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the navigation and main route', () => {
    expect(fixture.nativeElement.querySelector('app-navbar')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('main router-outlet')).toBeTruthy();
  });

  it('toggles dark mode for the page and its overlays', () => {
    const toggle = fixture.nativeElement.querySelector('[aria-label="Dark mode"]');
    toggle.click();
    expect(document.body.classList.contains('theme-dark')).toBeTrue();
    toggle.click();
    expect(document.body.classList.contains('theme-dark')).toBeFalse();
  });

  it('cleans up the theme when destroyed', () => {
    fixture.nativeElement.querySelector('[aria-label="Dark mode"]').click();
    fixture.destroy();
    expect(document.body.classList.contains('theme-dark')).toBeFalse();
  });
});
