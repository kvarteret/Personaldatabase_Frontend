import { Grupper } from './grupper';
import { Paarorende } from './paarorende';
import { Personal_kort } from './Personal_kort'; 
import { PersonalBilde } from './personal_bilde'; 

export class Personal {
    id: number;
    fornavn: string = '';
    etternavn: string = '';
    fullt_navn: string = '';
    brukerkonto: string = null;
    epost: string = '';
    arb_status: number = null;
    kjonn: string = 'u';
    fodselsdato: Date= null;
    gateadresse: string = null;
    postnummerid: number = null; 
    telefon: string = '';
    opprettet: Date; 
    personal_kort: Personal_kort[] = null; 
    paarorende: Paarorende[]; 
    grupper: Grupper[]; 
    personal_bilde:string = ''; 
    pingvinPoengSum: number;
    sisteSemester: number;
}

export class PersonalAdd{
    fornavn: string = null;
    etternavn: string = null;
    epost: string = null;
    kjonn: string = 'u';
    fodselsdato: Date= null;
    gateadresse: string = null;
    postnummerid: number = null; 
    telefon: string = '';
}

export class PersonalUpdate{
    fornavn: string = null;
    etternavn: string = null;
    epost: string = null;
    kjonn: string = 'u';
    fodselsdato: Date= null;
    gateadresse: string = null;
    postnummerid: number = null; 
    telefon: string = '';
}

export class PersonalListItem{
    id: number; 
    fornavn: string = '';
    etternavn: string = '';
    fodselsdato: string = '';
    telefon: string = ''; 
    profilThumb: string = '';
}