import { Gruppe } from './grupper';
import { Paarorende } from './paarorende';
import { PersonalKort } from './Personal_kort';
import { PersonalBilde } from './personal_bilde';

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
    personal_kort: PersonalKort[] = null;
    paarorende: Paarorende[];
    grupper: Gruppe[];
    personal_bilde = '';
    pingvinPoengSum: number;
    sisteSemester: number;

}

export function getFullName(personal: Personal) {
    return personal.fornavn.trim() + ' ' + personal.etternavn.trim();
}

export function getAllNames(personal: Personal) {
    return getFullName(personal).split(' ');
}

export class PersonalAdd {
    fornavn: string = null;
    etternavn: string = null;
    epost: string = null;
    kjonn = 'u';
    fodselsdato: Date = null;
    gateadresse: string = null;
    postnummerid: number = null;
    telefon = '';
}

export class PersonalUpdate {
    fornavn: string = null;
    etternavn: string = null;
    epost: string = null;
    kjonn = 'u';
    fodselsdato: Date = null;
    gateadresse: string = null;
    postnummerid: number = null;
    telefon = '';
}

export class PersonalListItem {
    id: number;
    fornavn = '';
    etternavn = '';
    fodselsdato = '';
    telefon = '';
    profilThumb = '';
}
