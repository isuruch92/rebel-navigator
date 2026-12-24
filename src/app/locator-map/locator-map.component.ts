import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  HostListener,
  Input,
  OnDestroy,
  output,
  signal,
} from "@angular/core";
import { fromLonLat } from "ol/proj";
import { Map } from "ol";
import VectorLayer from "ol/layer/Vector";
import { Point } from "ol/geom";
import { Marker } from "../_model/marker.model";
import { Color, MapService } from "./_service/map.service";
import { combineLatest, map, Observable, Subject, takeUntil, tap } from "rxjs";
import { AsyncPipe, NgIf } from "@angular/common";
import { MarkerService } from "./_service/marker.service";
import { PopupService } from "./_service/popup.service";
import { DistanceService } from "./_service/distance.service";
import { StateService } from "../_service/state/state.service";
import { EntityService } from "../_service/entity/entity.service";
import { EntityDetails } from "../_model/entity-details.model";
import { SnackBarType } from "../_model/snackbar.model";
import { ErrorHandlerService } from "../_service/error-handler/error-handler.service";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-locator-map",
  templateUrl: "./locator-map.component.html",
  styleUrls: ["./locator-map.component.scss"],
  standalone: true,
  imports: [NgIf, AsyncPipe, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocatorMapComponent implements AfterViewInit, OnDestroy {
  readonly entityMarked = output<void>();
  readonly locating = signal(false);
  private locationRequest = 0;
  @Input() markers!: Marker[];
  private map: Map | undefined;
  private markerLayer!: VectorLayer<any>;
  private destroy$: Subject<void> = new Subject<void>();
  public markedCount: number = 0;
  public mapClick$ = this.mapService.mapClick$.pipe(
    takeUntil(this.destroy$),
    tap((event: any) => {
      // A manual pin takes precedence over a pending browser request.
      this.locationRequest++;
      this.locating.set(false);
      this.handleMapClick(event);
    })
  );

  public mapHover$ = combineLatest([
    this.mapService.mapHover$,
    this.entityService.entities$,
  ]).pipe(
    takeUntil(this.destroy$),
    tap(([event, entities]: [any, EntityDetails[]]) => {
      this.handleMapHover(event, entities);
    })
  );

  public markedTarget$: Observable<any> = combineLatest([
    this.stateService.markedEntity$,
    this.entityService.entities$,
  ]).pipe(
    takeUntil(this.destroy$),
    map(([markedEntityId, entities]: [number, EntityDetails[]]) => {
      return entities.find((entity: EntityDetails) => {
        return entity.id === markedEntityId;
      });
    }),
    tap((entity: any) => {
      if (entity) {
        this.handleMarkEntity(entity);
      }
    })
  );

  constructor(
    private mapService: MapService,
    private markerService: MarkerService,
    private popupService: PopupService,
    private distanceService: DistanceService,
    private stateService: StateService,
    private entityService: EntityService,
    private errorHandlerService: ErrorHandlerService
  ) {}

  ngAfterViewInit(): void {
    this.map = this.mapService.initMap();

    this.addMarkers();
    this.addPopup();
  }

  ngOnDestroy(): void {
    this.locationRequest++;
    this.destroy$.next();
    this.destroy$.complete();
  }

  locate(): void {
    if (this.locating()) return;
    if (!window.isSecureContext) {
      this.locationError("Open this page over HTTPS to use your location.");
      return;
    }
    if (!navigator.geolocation) {
      this.locationError("Your browser doesn't support location access.");
      return;
    }

    const request = ++this.locationRequest;
    this.locating.set(true);
    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords: { longitude, latitude } }) => {
          if (request !== this.locationRequest) return;
          this.locating.set(false);
          const clickedCoords = fromLonLat([longitude, latitude]);
          this.handleMapClick({ longitude, latitude, clickedCoords });
          const view = this.map!.getView();
          view.setZoom(Math.max(4, view.getZoom() ?? 0));
          view.setCenter(clickedCoords);
          this.errorHandlerService.openSnackBar({
            message: "Your location is marked on the map.",
            type: SnackBarType.SUCCESS,
            duration: 2500,
          });
        },
        error => {
          if (request !== this.locationRequest) return;
          if (error.code === 1) {
            this.locationError("Allow location access in your browser or device settings.");
          } else if (error.code === 3) {
            this.locationError("Finding your location timed out. Try again.");
          } else {
            this.locationError("Location unavailable. Check your device's location services.");
          }
        },
        { timeout: 10000, maximumAge: 30000 }
      );
    } catch {
      this.locationError("Your browser blocked location access.");
    }
  }

  private locationError(message: string): void {
    this.locating.set(false);
    this.errorHandlerService.openSnackBar({
      message: message + " You can also tap the map to place a pin.",
      type: SnackBarType.ERROR,
      duration: 8000,
    });
  }

  public clearAllSelection() {
    const allFeatures = this.mapService.getAllMarkers(this.markerLayer);

    if (this.markedCount === 0 || !allFeatures || allFeatures.length === 0) {
      return;
    }

    allFeatures.forEach((feature) => {
      this.markerService.updateMarkerIcon(
        feature!,
        "/assets/marker-icon.png",
        48,
        48
      );
    });
    this.errorHandlerService.openSnackBar({
      message: "Selection cleared.",
      type: SnackBarType.SUCCESS,
      duration: 2000,
    });
    this.mapService.resetMapZoom();
    this.markedCount = 0;
  }

  private addMarkers(): void {
    const features = this.markerService.generateMarkerFeatures(this.markers);
    const source = this.mapService.createVectorSource();
    source.addFeatures(features);
    this.markerLayer = this.mapService.createVectorLayer();
    this.markerLayer.setSource(source);

    if (features?.length > 0) {
      features.forEach(feature => {
        this.mapService.flashMarker(feature, this.markerLayer, Color.BLUE);
      });
    }

    this.mapService.addLayer(this.markerLayer);
  }

  private addPopup(): void {
    const markerPopup = this.mapService.createOverlay(
      this.popupService.getPopupOptions("marker-popup")
    );
    this.popupService.setPopup(markerPopup);
    this.mapService.addOverlay(this.popupService.getPopup());
  }

  private handleMapClick(event: any): void {
    const clickedCoords = event.clickedCoords;
    // Remove the previous marker if it exists
    this.markerService.removeCurrentMarker(this.markerLayer);

    const markerFeature = this.markerService.createMarkerFeature(
      clickedCoords,
      "current",
      "/assets/current-marker-icon.png",
      32,
      48,
      [0.5, 1]
    );
    this.markerLayer.getSource().addFeature(markerFeature);

    // Set the new marker as the current marker
    this.markerService.setCurrentMarker(markerFeature);

    this.distanceService.calculateDistanceOfMarkers(
      this.markers,
      event.longitude,
      event.latitude
    );
    const sortedMarkers = this.distanceService.sortMarkersByDistance(
      this.markers
    );
    this.stateService.emitSortedMarkers(sortedMarkers);
  }

  private handleMapHover(event: any, entities: EntityDetails[]) {
    const feature = event.feature;
    if (feature && feature.getProperties()["id"]) {
      const marker = this.markers.find(
        (m) => m.id === feature.getProperties()["id"]
      )!;
      const entity = entities.find(
        (e) => e.id === feature.getProperties()["id"]
      )!;
      const flatCoordinates: number[] = (
        feature.getGeometry() as Point
      ).getFlatCoordinates();
      const coordinates: [number, number] = [
        flatCoordinates[0],
        flatCoordinates[1],
      ];
      if (marker) {
        this.popupService.showPopup(coordinates, marker, entity);
      }
    } else {
      this.popupService.hidePopup();
    }
  }

  private handleMarkEntity(entity: any) {
    const markerFeature = this.mapService.getMarkerFeatureById(
      entity.id,
      this.markerLayer
    );
    this.markerService.updateMarkerIcon(
      markerFeature!,
      "/assets/marker-icon-selected.png",
      48,
      48
    );
    this.mapService.flashMarker(markerFeature!, this.markerLayer, Color.RED);
    this.mapService.resetMapZoom();
    this.markedCount++;
    this.entityMarked.emit();
    this.errorHandlerService.openSnackBar({
      message: entity.name + " marked on the map.",
      type: SnackBarType.SUCCESS,
      duration: 2000,
    });
  }

  @HostListener("window:resize")
  protected onWindowResize(): void {
    this.mapService.updateMap();
  }
}
