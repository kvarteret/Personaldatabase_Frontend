import { Gruppe } from './grupper';
import { Kurs } from './kurs';
import { SokeListe } from './sokeListe';

export class AvansertSok {
    fodselFor: string;
    fodselEtter: string;
    pingvinPoengUnder: number;
    pingvinPoengOver: number;
    inkluderGrupper: SokeListe;
    inkluderNaavaerendeGrupper: SokeListe;
    inkluderKurs: SokeListe;
    ekskluderGrupper: SokeListe;
    ekskluderNaavaerendeGrupper: SokeListe;
    ekskluderKurs: SokeListe;

    // Utility
    sessionKey: string;

    constructor() {
        this.fodselFor = '';
        this.fodselEtter = '';
        this.inkluderGrupper = new SokeListe();
        this.inkluderNaavaerendeGrupper = new SokeListe();
        this.ekskluderGrupper = new SokeListe();
        this.ekskluderNaavaerendeGrupper = new SokeListe();
        this.inkluderKurs = new SokeListe();
        this.ekskluderKurs = new SokeListe();
    }
}
