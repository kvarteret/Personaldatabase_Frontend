import { Gruppe } from './grupper';
import { Paarorende } from './paarorende';

export class Personal {
    id: number;
    fornavn = '';
    etternavn = '';
    brukerkonto: string = null;
    epost = '';
    arb_status: number = null;
    kjonn = 'u';
    fodselsdato: Date = null;
    gateadresse: string = null;
    postnummerid: number = null;
    telefon = '';
    opprettet: Date;
    personal_bilde = '';
    pingvinPoengSum: number;
    sisteSemester: number;
    profileImg: File;
}

export function getFullName(personal: Personal) {
    return personal.fornavn.trim() + ' ' + personal.etternavn.trim();
}

export class PersonalBilde {
    id_personal: number = null;
    sha1 = '';
    filetype = '';
    opprettet: Date = null;
}

export class PersonalFil {
    id: number;
    id_personal: number;
    gruppekobling: number;
    filename: string;
    filetype: string;
}

export class PersonalHistorikkItem {
    id: number;
    id_personal: number;
    id_verv: number;
    personnavn: string;
    signert_kontrakt: boolean;
}

export class PersonalKort {
    id: number;
    id_personal: number;
    kortnummer: number;
    opprettet: Date;
}
