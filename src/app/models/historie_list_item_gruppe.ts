import { PersonalKort } from './personal_kort';

export class HistorieListItemGruppe {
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
