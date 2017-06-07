export class Administratorer {
    id: number;
    brukernavn: string;
    navn: string;
    status: number;
    sist_login: Date;
    ikke_godkjent_logins: number;
    logintype: number;
    epost: string;
    opprettet: Date; 
}