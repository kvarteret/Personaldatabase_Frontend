export class Gruppe {
    id: number;
    navn: string;
    beskrivelse: string;
    aktiv: boolean;
    aktiv_til_og_med: number;
    opprettet: Date;
    id_overgruppe: number;
}

export class GrupperAdd {
    navn = '';
    beskrivelse = '';
}

export class GrupperUpdate {
    navn = '';
    beskrivelse = '';
    aktiv: boolean = null;
    aktiv_til_og_med: number = null;
    id_overgruppe: number = null;
}

export class GruppeAssoc {
    id: number;
    navn: string;

    constructor(id: number, navn: string) {
        this.id = id;
        this.navn = navn;
    }
}
