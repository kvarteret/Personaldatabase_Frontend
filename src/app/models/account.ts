export class Account {
    id: number;
    username: string;
    name: string;
    email: string;
    status: AccountStatus;
    rememberMe: boolean;  
    // TODO Add additional fields if necessary
}
export class LoginAccount {
    username: string;
    password: string;
    rememberMe: boolean;
}
export class RegisterAccount {
    username: string;
    name: string;
    email: string;
    password: string;
}

export enum AccountStatus{
    ADMIN, 
    GRUPPEADMIN,
    TILSKUER
}