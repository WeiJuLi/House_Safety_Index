import { Component, input, output, signal, inject, effect, ChangeDetectionStrategy } from "@angular/core";
import { CommonModule } from '@angular/common';
import { 
    ReactiveFormsModule, 
    FormBuilder, 
    FormGroup, 
    Validators, 
    AbstractControl,
    ValidatorFn,
    ValidationErrors
  } from '@angular/forms';

export interface FormWeights {
    homeValueWeight: number;
    safetyValueWeight: number;
}

export interface FormRange {
    minHSI: number;
    maxHSI: number;
}

const sumIs100Validator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const house = control.get('homeValueWeight')?.value || 0;
    const safety = control.get('safetyValueWeight')?.value || 0;
    return house + safety === 100 ? null : { sumNot100 : true };
};

const rangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const min = control.get('minHSI')?.value || 0;
    const max = control.get('maxHSI')?.value || 100;
    return (min < max) ? null : { rangeInvalid: true };
};

@Component ({
    selector: 'app-form-view',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './app.form.view.component.html',
    styleUrl: './app.form.view.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
}) export class FormViewComponent {
    private fb = inject(FormBuilder);

    // Input Signals 
    initialWeights = input<FormWeights>({ homeValueWeight: 50, safetyValueWeight: 50}); // backup 用
    initialRanges = input<FormRange>({ minHSI: 50, maxHSI: 50}); // backup 
    
    // Output Signals 
    weightsSubmit = output<FormWeights>();
    rangeApply = output<[number, number]>();

    // Reactive forms 
    weightsForm: FormGroup;
    rangeForm: FormGroup;

    constructor(){
        const w = this.initialWeights();
        const r = this.initialRanges();

        this.weightsForm = this.fb.nonNullable.group({
            homeValueWeight: [w.homeValueWeight, [Validators.required, Validators.min(0), Validators.max(100)]],
            safetyValueWeight: [w.safetyValueWeight, [Validators.required, Validators.min(0), Validators.max(100)]]
        }, { validators : sumIs100Validator });

        this.rangeForm = this.fb.nonNullable.group({
            minHSI: [r.minHSI, [Validators.required, Validators.min(0), Validators.max(100)]],
            maxHSI: [r.maxHSI, [Validators.required, Validators.min(0), Validators.max(100)]]
        },{ validators : rangeValidator });

        // If the inital value sent from parent changes, then form initial value should change as well. 
        // But this changes will not trigger event emission.
        effect(() => {
            const newWeights = this.initialWeights();
            this.weightsForm.patchValue(newWeights, { emitEvent: false });
        });

        effect(() => {
            const newRanges = this.initialRanges();
            this.rangeForm.patchValue(newRanges, { emitEvent: false });
          });
    }

    // --- Actions ---

    onSubmitWeights(): void {
        if (this.weightsForm.valid) {
        // getRawValue 確保就算欄位 disabled 也能拿到值
        const val = this.weightsForm.getRawValue() as FormWeights;
        this.weightsSubmit.emit(val);
        } else {
        this.weightsForm.markAllAsTouched(); // 觸發紅字
        }
    }

    onApplyRange(): void {
        if (this.rangeForm.valid) {
        const { minHSI, maxHSI } = this.rangeForm.getRawValue();
        this.rangeApply.emit([minHSI, maxHSI]);
        } else {
        this.rangeForm.markAllAsTouched();
        }
    }

    // --- Helper Getters (讓 HTML 少打一點字) ---
    get wControls() { return this.weightsForm.controls; }
    get rControls() { return this.rangeForm.controls; }



}
