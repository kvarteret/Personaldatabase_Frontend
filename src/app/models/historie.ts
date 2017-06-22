import { Personal_kort } from './personal_kort'; 

export class Historie{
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
    personnavn: string = '';
    verv: string = ''; 
    telefon: string = '';
    internkort: Personal_kort[] = []; 
    semester: number = 0; 
    signert_kontrakt: boolean = null; 
}

export class HistorieListItemForKurs {
    id: number;
    opprettet: string;
    personnavn: string;
    semester: string;
}

