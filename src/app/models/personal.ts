import { Grupper } from './grupper';
import { Paarorende } from './paarorende';

export class Personal {
    id: number;
    fornavn: string = '';
    etternavn: string = '';
    fullt_navn: string = '';
    brukerkonto: string = null;
    e_post: string = '';
    arb_status: number = null;
    kjonn: string = 'u';
    fodselsdato: Date= null;
    gateaddresse: string = null;
    postnummerid: number = null; 
    telefon: string = '';
    opprettet: Date; 
    paarorende: Paarorende[]; 
    grupper: Grupper[]; 
}

