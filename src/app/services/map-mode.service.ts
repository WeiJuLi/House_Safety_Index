import { Injectable, signal, computed } from "@angular/core";

export type MapMode = 'light' | 'dark';

@Injectable({
    providedIn: 'root'
})
export class MapModeService {
    private _mapMode = signal<MapMode>('dark');
    readonly mapMode = this._mapMode.asReadonly();

    // use compute to generate a new variable, this have to be read by other components 
    readonly titleLayerUrl = computed(() => {
        const mode = this._mapMode()
        return mode === 'dark' ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    });

    // function for other components 
    // mode is a signal box. if signal box value changes, then run titleLayerUrl 
    toggleMode(): void {
        this._mapMode.update(mode => mode === 'dark' ? 'light' : 'dark');
    }

}
