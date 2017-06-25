import { PersonalKort } from './personal_kort';

export class Historie {
    id: number;
    id_personal: number;
    id_gruppe: number;
    id_verv: number;
    semester: number;
    signert_kontrakt: boolean;
    pingvinPoeng: number;
    opprettet: Date;
}

export class HistorieListItemForGruppe {
    personnavn = '';
    verv = '';
    telefon = '';
    internkort: PersonalKort[] = [];
    semester = 0;
    signert_kontrakt: boolean = null;
}

export class HistorieListItemForKurs {
    id: number;
    opprettet: string;
    personnavn: string;
    semester: string;
}
