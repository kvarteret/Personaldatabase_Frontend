import { Grupper } from './grupper';
import { Kurs } from './kurs';

export class Avansert_sok {
    fodselFor: string;
    fodselEtter: string;
    pingvinPoengUnder: number;
    pingvinPoengOver: number; 
    inkluderGrupper: Grupper[]; 
    inkluderNaavaerendeGrupper: Grupper[]; 
    ekskluderGrupper: Grupper[];
    ekskluderNaavaerendeGrupper: Grupper[]; 
    inkluderKurs: Kurs[];
    ekskluderKurs: Kurs[];

    constructor(){
        this.fodselFor = '01.01.2000';
        this.fodselEtter = '01.01.1980';
        this.pingvinPoengOver = 0;
        this.pingvinPoengUnder = 1000;
        this.inkluderGrupper = [];
        this.inkluderNaavaerendeGrupper = [];
        this.ekskluderGrupper = [];
        this.ekskluderNaavaerendeGrupper = [];
        this.inkluderKurs = [];
        this.ekskluderKurs = [];
    }
}