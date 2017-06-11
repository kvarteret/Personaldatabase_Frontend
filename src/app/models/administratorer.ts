export class Administratorer {
    id: number = null;
    brukernavn: string = '';
    navn: string = '';
    status: number;
    passord; 
    sist_login: Date; 
    ikke_godkjent_logins: number;
    logintype: number; 
    epost: string = '';
    opprettet: Date;  
}