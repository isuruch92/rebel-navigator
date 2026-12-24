import {Injectable} from '@angular/core';
import {Options} from "ol/Overlay";
import {Overlay} from "ol";
import {Marker} from "../../_model/marker.model";
import {EntityDetails} from "../../_model/entity-details.model";

@Injectable({
  providedIn: 'root'
})
export class PopupService {

  private popup!: Overlay;
  private availableIcons = [4, 8, 13, 15, 16, 20, 21, 22, 27];

  public getPopupOptions(anchorId: string): Options {
    return {
      element: document.getElementById(anchorId)!,
      positioning: 'bottom-center',
      stopEvent: false,
      offset: [0, -50]
    };
  }

  public setPopup(popup: Overlay): void {
    this.popup = popup;
  }

  public getPopup(): Overlay {
    return this.popup
  }

  public showPopup(coordinates: [number, number], marker: Marker, entity: EntityDetails): void {
    const content = document.createElement('div');
    content.style.cssText = 'display: flex; align-items: center;';
    const icon = document.createElement('img');
    const iconName = this.availableIcons.includes(entity.id) ? entity.id : 'icon-generic-character';
    icon.src = `assets/icons/${iconName}.svg`;
    icon.alt = 'Icon';
    icon.style.cssText = 'width: 24px; height: 24px; margin-right: 8px;';

    const details = document.createElement('div');
    const name = document.createElement('div');
    name.style.fontWeight = 'bold';
    name.textContent = entity.name;
    const id = document.createElement('div');
    id.textContent = `ID: ${marker?.id}`;
    details.append(name, id);
    if (marker?.distance) {
      const distance = document.createElement('div');
      const value = document.createElement('span');
      value.textContent = `${marker.distance.toFixed(2)} km`;
      distance.append('Distance: ', value);
      details.append(distance);
    }

    content.append(icon, details);
    this.popup.getElement()!.replaceChildren(content);
    this.popup.setPosition(coordinates);
  }

  public hidePopup(): void {
    this.popup.setPosition(undefined);
  }
}
