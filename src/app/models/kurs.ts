export class Kurs {
    id: number;
    navn: string;
    beskrivelse: string;
}

export class KursAddModel {
    navn = '';
    beskrivelse = '';
}

export class KursUpdateModel {
    id: number;
    navn = '';
    beskrivelse = '';
}

export class HistorieKursPersonal {
    id: number = null;
    kursId: number = null;
    kursnavn: string;
    semester: string;
}
