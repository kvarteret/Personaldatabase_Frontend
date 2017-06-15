export class Grupper {
    id: number;
    navn: string;
    beskrivelse: string;
    aktiv: boolean;
    aktiv_til_og_med: number;
    opprettet: Date;
    id_overgruppe: number;
}

export class GrupperAdd{
    navn: string = '';
    beskrivelse: string = ''; 
}

export class GrupperUpdate{
    navn: string = ''; 
    beskrivelse: string = '';
    aktiv: boolean = null;
    aktiv_til_og_med: number = null;
    id_overgruppe: number = null; 
}