import { Personal_kort } from './personal_kort';

export class Historie_List_Item_Gruppe {
    id_personal: number;
    personnavn: string;
    id_verv: number;
    verv: string;
    telefon: string;
    internkort: Personal_kort[];
    semester: string;
    signert_kontrakt: boolean;
    id: number;
}