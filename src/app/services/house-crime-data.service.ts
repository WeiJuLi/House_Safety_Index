import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  AllHouseCrimeData,
  HouseCrimeData,
  RecentCrimeData,
} from '../../types/models/house-crime-model';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HouseCrimeDataService {
  constructor(private http: HttpClient) {}
  private crimeData: AllHouseCrimeData | null = null; // Cache the data
  private rawApiResponse: any | null = null; // Cache raw API response for recent_crimes
  getCrimeData(): Observable<AllHouseCrimeData> {
    if (this.crimeData) {
      return of(this.crimeData);
    }
    return (
      this.http
        .get<any>(
          'https://storage.googleapis.com/dc-crime-data-zhangxuanqi-1762814591/data/frontend_data_final2.json'
        )
        // Convert the data to the AllHouseCrimeData type before passing it to the observable and give it to the subscriber
        .pipe(
          // trnasform apiResponse to  AllHouseCrimeData
          map((apiResponse) => {
            // Cache raw API response for accessing recent_crimes
            this.rawApiResponse = apiResponse;

            const transformedData: { [zipcode: string]: HouseCrimeData } = {};

            Object.keys(apiResponse.data).forEach((zipcode) => {
              const originalData = apiResponse.data[zipcode];
              transformedData[zipcode] = {
                crime_data: {
                  total_crimes: originalData.crime_stats?.total_crimes || 0,
                  by_offense: originalData.crime_stats?.by_offense || {},
                },
                house_data: {
                  total_population:
                    originalData.census_data?.total_population || 0,
                  per_capita_income:
                    originalData.census_data?.per_capita_income || 0,
                  median_rent: originalData.census_data?.median_rent || 0,
                  median_home_value:
                    originalData.census_data?.median_home_value || 0,
                },
                hci_index: {
                  default_hci_index:
                    originalData.hci?.default?.hci_score_100 || 0,
                  growth_indicator_100:
                    originalData.hci?.default?.growth_indicator_100 || 0,
                  safety_indicator_100:
                    originalData.hci?.default?.safety_indicator_100 || 0,
                  crime_rate_per_1000:
                    originalData.hci?.default?.crime_rate_per_1000 || 0,
                },
              };
            });
            return {
              data: transformedData,
            };
          }),
          // tap handle sideeffect or logging
          tap((transformedData) => {
            this.crimeData = transformedData;
          })
        )
    );
  }

  getCrimeDataByZipCode(zipCode: string): HouseCrimeData | null {
    if (!this.crimeData) {
      return null;
    }
    return this.crimeData.data[zipCode] || null;
  }

  getRecentCrimeByZipCode(zipCode: string): Observable<RecentCrimeData[]> {
    // RecentCrimeData[] 表示：一個陣列，裡面的每個元素都是 RecentCrimeData
    // Use cached raw API response if available
    if (this.rawApiResponse) {
      const zipCodeRecentCrimes =
        this.rawApiResponse?.data[zipCode]?.crime_stats?.recent_crimes;
      if (zipCodeRecentCrimes && Array.isArray(zipCodeRecentCrimes)) {
        return of(zipCodeRecentCrimes as RecentCrimeData[]);
      }
      return of([]);
    }
    // Otherwise fetch from API
    return this.http
      .get<any>(
        'https://storage.googleapis.com/dc-crime-data-zhangxuanqi-1762814591/data/dc_crime_zillow_combined.json'
      )
      .pipe(
        map((apiResponse) => {
          // Cache the raw response
          this.rawApiResponse = apiResponse;
          const zipCodeRecentCrimes =
            apiResponse?.data[zipCode]?.crime_stats?.recent_crimes;
          if (!zipCodeRecentCrimes || !Array.isArray(zipCodeRecentCrimes)) {
            return [];
          }
          return zipCodeRecentCrimes as RecentCrimeData[];
        })
      );
  }
}
