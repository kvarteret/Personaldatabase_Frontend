import { Grupper } from './grupper';
import { Kurs } from './kurs';
import { sokeListe } from './sokeListe';

export class Avansert_sok {
    fodselFor: string;
    fodselEtter: string;
    pingvinPoengUnder: number;
    pingvinPoengOver: number;  
    inkluderGrupper: sokeListe;
    inkluderNaavaerendeGrupper:sokeListe;
    inkluderKurs: sokeListe;
    ekskluderGrupper:sokeListe;
    ekskluderNaavaerendeGrupper: sokeListe;
    ekskluderKurs: sokeListe;

    constructor(){
        this.fodselFor = '1990-01-01T23:00:00.000Z';
        this.fodselEtter = '1980-01-01T23:00:00.000Z';
        //this.pingvinPoengOver = 0;
        //this.pingvinPoengUnder = 1000;
        this.inkluderGrupper = new sokeListe();
        this.inkluderNaavaerendeGrupper = new sokeListe();
        this.ekskluderGrupper = new sokeListe();
        this.ekskluderNaavaerendeGrupper = new sokeListe();
        this.inkluderKurs = new sokeListe();
        this.ekskluderKurs = new sokeListe();
    }
}