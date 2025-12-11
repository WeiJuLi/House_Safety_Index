import { Component, OnInit, OnDestroy, Output, EventEmitter} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HouseCrimeDataService } from './services/house-crime-data.service';
import { AllHouseCrimeData } from '../types/models/house-crime-model';
import { Subscription } from 'rxjs';


@Component({
    selector: 'app-form',
    templateUrl: './app.form.component.html',
    styleUrls: ['./app.form.component.css'],
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class AppFormComponent implements OnInit, OnDestroy {

    constructor(private houseCrimeDataService: HouseCrimeDataService){}

    // run loadHouseCrimeData() during ngOnInit(), constructor is too early and onChanges changes so many times 
    ngOnInit(): void {
        this.loadHouseCrimeData();
    }

    homeValueWeight: number = 50;
    crimeValueWeight: number = 50;
    errorMessage: string = '';
    minHCI: number = 75.00;
    maxHCI: number = 100.00;
    private houseCrimeData: AllHouseCrimeData | null = null;
    // You don’t need to make it public.
    // The parent doesn’t read child.calculatedHCI — it only gets the value through the @Output() event.

    private calculatedHSI: {[zipCode: string]: number} = {};

    @Output() newHSI = new EventEmitter<{ [zipCode: string] : number }>();
    @Output() newHSIRange = new EventEmitter<[number, number]>();

    private subscription: Subscription = new Subscription();

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    private loadHouseCrimeData(): void {
        this.subscription.add(
            this.houseCrimeDataService.getCrimeData().subscribe({
                next: (data) => {
                    this.houseCrimeData = data;
                    console.log('House Crime data is ready:', data)
                }, 
                error: (error) => {
                    console.log('Data fetching error:', error)
                }
            })
        )
    }

    onSubmit() {
        if (!this.houseCrimeData){
            this.errorMessage = 'Data is still loading, please wait...';
            return;
        }
        if (this.homeValueWeight + this.crimeValueWeight !== 100){
            this.errorMessage = 'The sum of home value weight and crime value weight must be 100%';
            return;
        }
        this.errorMessage = '';
        this.calculatedHSI = {};
        const localHouseCrimeData = this.houseCrimeData
        Object.keys(localHouseCrimeData.data || {}).forEach(zipCode => {
            const zipData = localHouseCrimeData.data[zipCode];
            const growthIndex = zipData.hci_index.growth_indicator_100;
            const safetyIndex = zipData.hci_index.safety_indicator_100;

            const newHSI = (this.homeValueWeight / 100) * growthIndex + (this.crimeValueWeight / 100) * safetyIndex;
            this.calculatedHSI[zipCode] = newHSI;
            
        });
        this.newHSI.emit(this.calculatedHSI);
        return;
    }

    get isValidRange(): boolean {
        return this.minHCI >= 0 && this.maxHCI <= 100 && this.minHCI < this.maxHCI;
    }

    onApply() {
        this.newHSIRange.emit([this.minHCI, this.maxHCI]);
    }

    

}

