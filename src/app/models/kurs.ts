export class Kurs {
    id: number;
    navn: string;
    beskrivelse: string;
}

export class KursAdd {
    navn = '';
    beskrivelse = '';
}

export class KursUpdate {
    navn = '';
    beskrivelse = '';
}

export class KursListItemForPersonal {
    id: number = null;
    kursId: number = null;
    kursnavn: string;
    semester: string;
}
