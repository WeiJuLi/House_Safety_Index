import * as L from 'leaflet';
import {
  Component,
  AfterViewInit,
  effect,
  inject
} from '@angular/core';
import 'leaflet/dist/leaflet.css'; // Leaflet CSS
import { HouseCrimeDataService } from './services/house-crime-data.service';
import { MapModeService } from './services/map-mode.service';
import { HouseCrimeData } from '../types/models/house-crime-model';
import { HSICalculationService } from './services/hsi-calculator.service';


@Component({
  selector: 'app-dc-map',
  standalone: true,
  imports: [],
  template: ` <div id="map" style="height: 900px; width: 100%;"></div> `,
  styleUrl: './app.dc.map.component.css',
})
export class AppDcMapComponent implements AfterViewInit {
  private map!: L.Map;
  private currentPopup: L.Popup | null = null;
  private currentZipCode: string | null = null;
  private geoLayer: L.GeoJSON | null = null;
  private tileLayer: L.TileLayer | null = null;
  // service can use private if we only use service in typeScript code
  private houseCrimeDataService = inject(HouseCrimeDataService);
  private mapModeService = inject(MapModeService);
  private hsiCalculationService = inject(HSICalculationService);

  hsiData = this.hsiCalculationService.hsiData;
  range = this.hsiCalculationService.range;

  constructor() {

    effect(() => {
      const url = this.mapModeService.titleLayerUrl();
      if (this.map) {
        this.updateTileLayer(url);
      }
    });

   
    effect(() => {
      const hsi = this.hsiData();
      if (hsi && this.currentPopup && this.currentZipCode) {
        this.updatePopupContent();
      }
    });

    
    effect(() => {
      const hsi = this.hsiData();
      const [min, max] = this.range();
      
      if (this.geoLayer && (hsi !== null || min !== undefined || max !== undefined)) {
        this.updateGeoJsonStyles();
      }
    });
  }

  ngAfterViewInit(): void {
    // Ensure the DOM is fully rendered
    setTimeout(() => {
      this.initMap();
      this.loadCrimeData();
      this.loadGeoJson();
    }, 0);
  }

  private initMap(): void {
    // Check if the container exists
    const mapElement = document.getElementById('map');
    if (!mapElement) {
      console.error('Map container not found');
      return;
    }

    // Initialize the map
    this.map = L.map('map', {
      center: [38.9, -77.02], // DC coordinates
      zoom: 12,
      zoomControl: true,
    });

    const initialUrl = this.mapModeService.titleLayerUrl();
    this.tileLayer = L.tileLayer(initialUrl, {
      attribution:
        '&copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
      minZoom: 3,
    }).addTo(this.map);

    setTimeout(() => {
      this.map.invalidateSize();
    }, 100);
  }

  private updateTileLayer(url: string): void {
    if (!this.map) {
      return;
    }


    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }

    
    this.tileLayer = L.tileLayer(url, {
      attribution:
        '&copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
      minZoom: 3,
    }).addTo(this.map);
  }

  private loadCrimeData(): void {
    this.houseCrimeDataService.getCrimeData().subscribe({
      next: (data) => {
        console.log('Crime data loaded:', data);
      },
      error: (error) => {
        console.error('Error loading crime data:', error);
      },
    });
  }

  private updatePopupContent(): void {
    if (!this.currentPopup || !this.currentZipCode) {
      return;
    }
    const zip = this.currentZipCode;
    const zipData = this.houseCrimeDataService.getCrimeDataByZipCode(zip);

    if (!zipData) {
      return;
    }

    const newPopupContent = this.createPopupContent(zip, zipData);
    this.currentPopup.setContent(newPopupContent);
  }

  private createPopupContent(zip: string, zipData: HouseCrimeData): string {
    const hsi = this.hsiData();
    const rawHciValue =
      hsi?.[zip] ?? zipData.hci_index?.default_hci_index ?? 'N/A';
    const hciValue =
      typeof rawHciValue === 'number' ? rawHciValue.toFixed(2) : rawHciValue;

    return `
      <div class="popup-container">
        <div class="popup-header">
          <div class="popup-title-hci">HSI Index: ${hciValue}</div>
          <div class="popup-title-zip">ZIP Code: ${zip}</div>
        </div>
        
        <div class="popup-content">
          <!-- Crime Data Section -->
          <div class="popup-accordion">
            <div class="popup-accordion-header" onclick="
              const container = this.closest('.popup-container');
              const allAccordions = container.querySelectorAll('.popup-accordion');
              const currentAccordion = this.parentElement;
              const wasActive = currentAccordion.classList.contains('active');
              
              allAccordions.forEach(acc => {
                acc.classList.remove('active');
              });
              
              if (!wasActive) {
                setTimeout(() => {
                  currentAccordion.classList.add('active');
                }, 50);
              }
            ">
              <div class="popup-section-title">Crime Statistics</div>
              <span class="popup-accordion-icon">▼</span>
            </div>
            <div class="popup-accordion-content">
              <div class="popup-item">
                <span class="popup-label">Total Crimes:</span>
                <span class="popup-value">${
                  zipData.crime_data?.total_crimes ?? 'N/A'
                }</span>
              </div>
              ${
                zipData.crime_data?.by_offense
                  ? `
              <div class="popup-subsection">
                <div class="popup-subsection-title">Crimes by Offense:</div>
                <div class="popup-offense-scrollable">
                  ${Object.entries(zipData.crime_data.by_offense)
                    .map(
                      ([offense, count]) => `
                    <div class="popup-item-small">
                      <span class="popup-label-small">${offense}:</span>
                      <span class="popup-value-small">${count}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                  : ''
              }
            </div>
          </div>
          
          <!-- House Data Section -->
          <div class="popup-accordion">
            <div class="popup-accordion-header" onclick="
              const container = this.closest('.popup-container');
              const allAccordions = container.querySelectorAll('.popup-accordion');
              const currentAccordion = this.parentElement;
              const wasActive = currentAccordion.classList.contains('active');
              
              allAccordions.forEach(acc => {
                acc.classList.remove('active');
              });
              
              if (!wasActive) {
                setTimeout(() => {
                  currentAccordion.classList.add('active');
                }, 50);
              }
            ">
              <div class="popup-section-title">Housing & Demographics</div>
              <span class="popup-accordion-icon">▼</span>
            </div>
            <div class="popup-accordion-content">
              <div class="popup-item">
                <span class="popup-label">Total Population:</span>
                <span class="popup-value">${
                  zipData.house_data?.total_population?.toLocaleString() ??
                  'N/A'
                }</span>
              </div>
              <div class="popup-item">
                <span class="popup-label">Per Capita Income:</span>
                <span class="popup-value">$${
                  zipData.house_data?.per_capita_income?.toLocaleString() ??
                  'N/A'
                }</span>
              </div>
              <div class="popup-item">
                <span class="popup-label">Median Rent:</span>
                <span class="popup-value">$${
                  zipData.house_data?.median_rent?.toLocaleString() ?? 'N/A'
                }</span>
              </div>
              <div class="popup-item">
                <span class="popup-label">Median Home Value:</span>
                <span class="popup-value">$${
                  zipData.house_data?.median_home_value?.toLocaleString() ??
                  'N/A'
                }</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private loadGeoJson(): void {
    fetch('/Zip_Codes.geojson')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log('GeoJSON data loaded:', data);

        const geoLayer = L.geoJSON(data, {
          style: (feature) => {
            const zipCode = feature?.properties?.ZIPCODE;
            if (zipCode) {
              return this.getStyleForZipCode(zipCode);
            }
            return {
              weight: 1,
              color: 'rgb(238, 252, 37)',
              fillColor: 'rgb(228, 247, 177)',
              fillOpacity: 0.1,
            };
          },
          onEachFeature: (feature, layer) => {
            layer.on('mouseover', () => {
              (layer as L.Path).setStyle({
                weight: 2,
                color: 'rgb(0, 255, 229)',
                fillColor: 'rgba(0, 162, 255, 0.4)',
                fillOpacity: 0.7,
              });
              (layer as L.Path).bringToFront();
            });

            layer.on('mouseout', () => {
              const zip = feature.properties.ZIPCODE;
              const style = this.getStyleForZipCode(zip);
              (layer as L.Path).setStyle(style);
            });

            // Bind click event to each ZIP Code area
            layer.on('click', (e: L.LeafletMouseEvent) => {
              const zip = feature.properties.ZIPCODE;
              const zipData =
                this.houseCrimeDataService.getCrimeDataByZipCode(zip);

              let popupContent: string;

              if (zipData) {
                popupContent = this.createPopupContent(zip, zipData);
              } else {
                popupContent = 'No data available for this ZIP code';
              }

              const popup = L.popup()
                .setLatLng(e.latlng)
                .setContent(popupContent)
                .openOn(this.map);

              this.currentPopup = popup;
              this.currentZipCode = zip;
            });
          },
        });

        // save geoLayer
        this.geoLayer = geoLayer;

        // Add the layer to the map
        geoLayer.addTo(this.map);

        // Adjust the map view to fit all the blocks on the screen
        this.map.fitBounds(geoLayer.getBounds());
      })
      .catch((error) => {
        console.error('Error loading GeoJSON:', error);
      });
  }

  private getStyleForZipCode(zipCode: string) {
    const zipData = this.houseCrimeDataService.getCrimeDataByZipCode(zipCode);
    // If there is no new hsi then we use default index
    const hsi = this.hsiData();
    const [minHSI, maxHSI] = this.range();
    
    const hsiValue =
      hsi?.[zipCode] ?? zipData?.hci_index.default_hci_index ?? 'N/A';
    const isInRange = hsiValue !== 'N/A' && (hsiValue >= minHSI && hsiValue <= maxHSI);

    if (isInRange) {
      return {
        color: 'rgb(251, 0, 255)',
        weight: 1,
        fillColor: 'rgb(248, 177, 255)',
        fillOpacity: 0.3,
        opacity: 1,
      };
    } else {
      return {
        weight: 1,
        color: 'rgb(158, 158, 13)',
        fillColor: 'rgb(247, 178, 159)',
        fillOpacity: 0.1,
      };
    }
  }

  private updateGeoJsonStyles(): void {
    if (!this.geoLayer) {
      return;
    }
    this.geoLayer.eachLayer((layer) => {
      const feature = (layer as any).feature;
      if (feature && feature.properties && feature.properties.ZIPCODE) {
        const zipCode = feature.properties.ZIPCODE;
        const style = this.getStyleForZipCode(zipCode);
        (layer as L.Path).setStyle(style);
      }
    });
  }
}
