import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

import { HouseCrimeDataService } from './services/house-crime-data.service';
import { HSICalculationService,  } from './services/hsi-calculator.service';

import { AllHouseCrimeData } from '../types/models/house-crime-model';
import { FormViewComponent, FormWeights, FormRange } from './app.form.view.component';

@Component ({
    selector: 'app-form-container',
    standalone: true,
    imports: [CommonModule, FormViewComponent],
    template: 
    `@if (errorMessage()) {
        <div class="error-banner">
            {{ errorMessage() }}
        </div>
    }

    <app-form-view
    [initialWeights]="initialWeights()"
    [initialRanges]="initialRanges()"
    
    (weightsSubmit)="onWeightsSubmit($event)"
    (rangeApply)="onRangeApply($event)"
    ></app-form-view>`,
    styleUrl: './app.form.container.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
}) export class AppFormContainerComponent {
    private houseCrimeDataService = inject(HouseCrimeDataService);
    private hsiCalculationService = inject(HSICalculationService);

    errorMessage = signal('');

    initialWeights = this.hsiCalculationService.weights;
    initialRanges = computed<FormRange>(() => {
        const [min, max] = this.hsiCalculationService.range();
        return { minHSI: min, maxHSI: max };
      });

    data = toSignal(
        this.houseCrimeDataService.getCrimeData().pipe(
            catchError((error) => {
                console.error('Data fetching error:', error);
                this.errorMessage.set('Failed to load data. Please try again.');

                return of(null);
            })
        ), { initialValue: null as AllHouseCrimeData | null}
    );

    isLoading = computed(() => {
        return this.data() === null;
    });

    // Event handlers 
    onWeightsSubmit(formWeights: FormWeights){
        const houseCrimeData = this.data();
        if (!houseCrimeData) {
            this.errorMessage.set('Data is still loading...');
            return;
        }

        try {
            this.errorMessage.set('');
            this.hsiCalculationService.calculateUpdateHSI(houseCrimeData, formWeights);
            console.log('Update & Calculation successful');

        } catch (error) {
            this.errorMessage.set(error instanceof Error? error.message : 'Calculation failed');
        }
    }

    onRangeApply(range: [number, number]): void {
        this.hsiCalculationService.updateRange(range);
    }
}