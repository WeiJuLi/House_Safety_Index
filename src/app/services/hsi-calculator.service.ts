import { Injectable, signal } from '@angular/core';
import { AllHouseCrimeData } from '../../types/models/house-crime-model';


export type HSICalculationResult = { [zipCode: string]: number };
export interface HSIWeights {
    homeValueWeight: number;
    safetyValueWeight: number;
  }

@Injectable({
    providedIn: 'root'
})
export class HSICalculationService {
    private _hsiData = signal<HSICalculationResult | null>(null);
    readonly hsiData = this._hsiData.asReadonly();

    private _weights = signal<HSIWeights>({homeValueWeight : 50, safetyValueWeight: 50});
    readonly weights = this._weights.asReadonly();

    private _range = signal<[number, number]>([60, 100]);
    readonly range = this._range.asReadonly();

    calculateUpdateHSI(
        data: AllHouseCrimeData,
        weights: HSIWeights
    ): void {
        if (!this.validateWeights(weights)) {
            throw new Error(
                'The sum of home value weight and safety value weight must be 100%'
            );
        }

        if (!data || !data.data){
            throw new Error('House safety data is required for calculation');
        }

        this._weights.set(weights);

        const calculatedHSI : HSICalculationResult = {};

        Object.keys(data.data).forEach(zipCode => {
            const zipData = data.data[zipCode];
            const growthIndex = zipData.hci_index?.growth_indicator_100 ?? 0;
            const safetyIndex = zipData.hci_index?.safety_indicator_100 ?? 0;

            const newHSI = (weights.homeValueWeight / 100) * growthIndex + 
            (weights.safetyValueWeight / 100) * safetyIndex;

            calculatedHSI[zipCode] = newHSI;
        });
        this._hsiData.set(calculatedHSI);
    }

    validateWeights(weights: HSIWeights): boolean {
        return weights.homeValueWeight + weights.safetyValueWeight === 100;
    }


    updateRange(range: [number, number]): void {
        this._range.set(range);
    }


}