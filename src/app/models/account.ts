import { Constants } from './../constants';

export class Account {
    id: number;
    username: string;
    name: string;
    email: string;
    status: AccountStatus;
    rememberMe: boolean;
}

export class LoginAccount {
    username: string;
    password: string;
    rememberMe: boolean;
}

export class RefreshAccount {
    username: string;
    refreshToken: string;
    rememberMe: boolean;

    constructor(username: string, refreshToken: string) {
        this.username = username;
        this.refreshToken = refreshToken;
        this.rememberMe = true;
    }
}

export class RegisterAccount {
    username: string;
    name: string;
    email: string;
    password: string;
}

export enum AccountStatus {
    ADMIN,
    GRUPPEADMIN,
    TILSKUER
}

export class ChangeUserRoleModel {
    Status: string;
    UserId: number;
}

export namespace AccountStatus {
    export function accountStatusToRoleName(as: AccountStatus) {
        switch (as) {
            case AccountStatus.ADMIN:
                return Constants.ADMIN;
            case AccountStatus.GRUPPEADMIN:
                return Constants.GRUPPEADMIN;
            case AccountStatus.TILSKUER:
                return Constants.TILSKUER;
        }
    }

    export function roleNameToAccountStatus(rn: string) {
        switch (rn) {
            case Constants.ADMIN:
                return AccountStatus.ADMIN;
            case Constants.GRUPPEADMIN:
                return AccountStatus.GRUPPEADMIN;
            case Constants.TILSKUER:
                return AccountStatus.TILSKUER;
        }
    }

    export function toList() {
        const list = [];
        list.push(accountStatusToRoleName(AccountStatus.ADMIN));
        list.push(accountStatusToRoleName(AccountStatus.GRUPPEADMIN));
        list.push(accountStatusToRoleName(AccountStatus.TILSKUER));
        return list;
    }
}


