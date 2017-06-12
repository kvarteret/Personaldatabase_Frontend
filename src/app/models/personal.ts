import { Grupper } from './grupper';
import { Paarorende } from './paarorende';
import { Personal_kort } from './Personal_kort'; 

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
}

