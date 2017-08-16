import { PersonalKort } from './personal';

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

export class HistorieGruppe {
    id_personal: number;
    personnavn: string;
    id_verv: number;
    verv: string;
    telefon: string;
    internkort: PersonalKort[];
    semester: string;
    signert_kontrakt: boolean;
    id: number;
}

export class HistorieKurs {
    id: number;
    id_personal: number;
    personnavn: string;
    semester: string;
    opprettet: string;
}
