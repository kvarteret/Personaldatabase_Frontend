export class Kurs {
    id: number; 
    navn: string;
    beskrivelse: string;
}

export class KursAdd {
    navn: string = '';
    beskrivelse: string = '';
}

export class KursUpdate {
    navn: string = '';
    beskrivelse: string = '';
}