// For all zipcodes
export interface AllHouseCrimeData {
  data: { [zipcode: string]: HouseCrimeData };
}

// For one zipcode
export interface HouseCrimeData {
  crime_data: CrimeData;
  house_data: HouseData;
  hci_index: HCIIndex;
}

// Crime Data for one zipcode
export interface CrimeData {
  total_crimes: number;
  by_offense: { string: number };
}

// House Data for one zipcode
export interface HouseData {
  total_population: number;
  per_capita_income: number;
  median_rent: number;
  median_home_value: number;
}

// HCI Index for one zipcode
export interface HCIIndex {
  default_hci_index: number;
  growth_indicator_100: number;
  safety_indicator_100: number;
  crime_rate_per_1000: number;
}

// Recent Crime Data
export interface RecentCrimeData {
  report_date: string;
  type: string;
  address: string;
}
