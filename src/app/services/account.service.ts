import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Account, RegisterAccount, LoginAccount, AccountStatus, ChangeUserRoleModel } from './../models/account';
import { Router } from '@angular/router';
import { ServerService } from './server.service';
import { Constants, TokenConstants, RouteConstants } from 'app/constants';
import { MdSnackBar } from '@angular/material';
import { Gruppe, GruppeAssoc } from 'app/models/grupper';
import { ExtendedHttpService } from 'app/services/http.service';


@Injectable()
export class AccountService {

    private dataStore: {
        selectedAccount: Account,
        accountList: Account[],
        loggedInAccount: Account
    };

    selectedAccount: Observable<Account>;
    private _selectedAccount: BehaviorSubject<Account>;

    accountList: Observable<Account[]>;
    private _accountList: BehaviorSubject<Account[]>;

    loggedInAccount: Observable<Account>;
    private _loggedInAccount: BehaviorSubject<Account>;

    constructor(
        private http: ExtendedHttpService,
        private router: Router,
        private ss: ServerService,
        public snackBar: MdSnackBar
    ) {
        this.dataStore = {
            selectedAccount: null,
            accountList: [],
            loggedInAccount: null
        };

        this._selectedAccount = new BehaviorSubject<Account>(null);
        this.selectedAccount = this._selectedAccount.asObservable();

        this._accountList = new BehaviorSubject<Account[]>(null);
        this.accountList = this._accountList.asObservable();

        this._loggedInAccount = new BehaviorSubject<Account>(null);
        this.loggedInAccount = this._loggedInAccount.asObservable();
    }

    /**
     * Account-specific functionality
     */

    createToken(account: LoginAccount) {
        const body = JSON.stringify(account);
        return this.http.jsonPostNoAuth(this.ss.baseUrl + 'account/createtoken', body)
            .toPromise()
            .then(response => {
                const refreshToken = response.json() && response.json().refresh_token;
                if (refreshToken) {
                    localStorage.setItem(TokenConstants.RefreshToken, refreshToken);
                }
                const accessToken = response.json() && response.json().access_token;
                if (accessToken) {
                    const expiration = response.json().expiration;
                    localStorage.setItem(TokenConstants.AccessToken, JSON.stringify(accessToken));
                    localStorage.setItem(TokenConstants.Expiration, expiration);
                    this.http.calculateExpirationDuration();
                    return this.loginAccount(account);
                }
            });
    }

    loginAccount(account: LoginAccount) {
        const body = JSON.stringify(account);
        return this.http.jsonPost(this.ss.baseUrl + 'account/login', body)
            .toPromise()
            .then(response => {
                const loggedInAccount: Account = response.json();
                loggedInAccount.rememberMe = account.rememberMe;
                this.setLoggedInAccount(loggedInAccount);
                localStorage.setItem(Constants.CurrentUser, JSON.stringify(loggedInAccount));
                this.dataStore.loggedInAccount = loggedInAccount;
                this._loggedInAccount.next(Object.assign({}, this.dataStore).loggedInAccount);
                return true;
            });
    }

    logout() {
        const obj = {};
        const body = JSON.stringify(obj);
        this.http.jsonPost(this.ss.baseUrl + 'account/logout', body)
            .toPromise()
            .then(result => {
                localStorage.removeItem(TokenConstants.AccessToken);
                localStorage.removeItem(TokenConstants.RefreshToken);
                localStorage.removeItem(TokenConstants.Expiration);
                this.router.navigate([RouteConstants.Login]);
            });
    }

    /**
     * Functionality for the logged-in user.
     */

    checkForLoggedInAccount() {
        const account = JSON.parse(sessionStorage.getItem('loggedInAccount'));
        this.dataStore.loggedInAccount = account;
        this._loggedInAccount.next(Object.assign({}, this.dataStore).loggedInAccount);
    }

    setLoggedInAccount(account: Account) {
        sessionStorage.setItem('loggedInAccount', JSON.stringify(account));
    }

    setAccounts(accounts) {
        this.dataStore.accountList = accounts;
        this._accountList.next(Object.assign({}, this.dataStore).accountList);
    };

    selectAccount(account: Account) {
        this.dataStore.selectedAccount = account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount);
        sessionStorage.setItem('SelectedAccount', JSON.stringify(account));
    }

    checkForSelectedAccount() {
        const account = JSON.parse(sessionStorage.getItem('SelectedAccount'));
        this.dataStore.selectedAccount = account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount);
    }

    registerAccount(account: RegisterAccount) {
        const body = JSON.stringify(account);
        return this.http.jsonPost(this.ss.baseUrl + 'account/register', body)
            .toPromise()
            .then(result => {
                const accountId = result.text;
            });
    }

    changePassword(oldPassword, newPassword) {
        const obj = {
            oldpassword: oldPassword,
            newpassword: newPassword,
            username: this.dataStore.loggedInAccount.username
        };

        const body = JSON.stringify(obj);
        return this.http.jsonPost(this.ss.baseUrl + 'account/changepassword', body)
            .toPromise();
    }

    getAssocGrupperForCurrentUser() {
        const user = JSON.parse(localStorage.getItem(Constants.CurrentUser));
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/getassociatedgrupper/' + user.id)
            .toPromise();
    }

    /**
     * Functionality for other accounts, not logged in.
     */

    getAllAccounts() {
        this.http.extendedGet(this.ss.baseUrl + 'account/getall')
            .toPromise()
            .then(accounts => {
                const decoded = accounts.json();
                this.setAccounts(decoded);
            });
    }

    forgotPassword(username: string): any {
        const uncoded = {
            username: username
        };

        const body = JSON.stringify(uncoded);
        console.log(body);
        return this.http.jsonPostNoAuth(this.ss.baseUrl + 'account/forgotpassword', body)
            .toPromise();
    }

    resetPassword(username: string, password: string, code: string) {
        const uncoded = {
            username: username,
            password: password,
            code: code,
        };

        const body = JSON.stringify(uncoded);
        return this.http.jsonPost(this.ss.baseUrl + 'account/resetpassword', body)
            .toPromise()
            .then( response => {
                return response;
            });
    }

    updateAccount(account: Account) {
        const result = false;
        for (let i = 0; i < this.dataStore.accountList.length; i++) {
            if (account.id === this.dataStore.accountList[i].id) {
                this.dataStore.accountList[i] = account;
                this._accountList.next(Object.assign({}, this.dataStore).accountList);
            }
        }

        return this.updateAccountBackend(account);
    }

    updateAccountBackend(account: Account) {
        const body = JSON.stringify(account);
        return this.http.jsonPost(this.ss.baseUrl + 'account/update', body)
            .toPromise()
            .then(response => {
                if (status = '200') {
                    this.snackBar.open('Brukeren ble oppdatert.', null, {
                        duration: 5000
                    });
                } else {
                    this.snackBar.open('Noe gikk galt. Prøv igjen senere.', null, {
                        duration: 5000
                    });
                }
            });
    }

    deleteAccount(account: Account) {
        const result = false;
        for (let i = 0; i < this.dataStore.accountList.length; i++) {
            if (account.id === this.dataStore.accountList[i].id) {
                this.dataStore.accountList.splice(i, 1);
            }
        }
        return this.deleteAccountBackend(account);
    }

    deleteAccountBackend(account: Account) {
        return this.http.extendedGet(this.ss.baseUrl + 'account/remove/' + account.id)
            .toPromise();
    }

    /**
     * Support Methods
     */

    changeAccountStatus(newRole) {
        const body = JSON.stringify(newRole);
        return this.http.jsonPost(this.ss.baseUrl + 'authority/changeuserstatus', body)
            .toPromise();
    }

    updateAfterStatusChange(newRole) {
        for (let i = 0; i < this.dataStore.accountList.length; i++) {
            if (newRole.UserId === this.dataStore.accountList[i].id) {
                this.dataStore.accountList[i].id = newRole.UserId;
                this._accountList.next(Object.assign({}, this.dataStore).accountList);
            }
        }
    }

    getAssociatedGrupper(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/getassociatedgrupper/' + id)
            .toPromise();
    }

    handleError(error: any): Promise<any> {
        console.error('An error occurred', error);
        return Promise.reject(error.message || error);
    }

    pingAsTilskuer() {
        return this.http.extendedGet(this.ss.baseUrl + 'debug/pingastilskuer')
            .toPromise();
    }

    private getAuthLevel() {
        const user: Account = JSON.parse(localStorage.getItem(Constants.CurrentUser));
        return user.status;
    }

    isAdmin() {
        return this.getAuthLevel() === AccountStatus.ADMIN;
    }

    isGruppeadmin() {
        return this.getAuthLevel() === AccountStatus.GRUPPEADMIN;
    }

    isTilskuer() {
        return this.getAuthLevel() === AccountStatus.TILSKUER;
    }

    isValidGroupAdmin(groupId: number, associatedGroups: GruppeAssoc[]) {
    if (this.isAdmin()) {
            return true;
        }
        let success = false;
        if (this.isGruppeadmin()) {
            associatedGroups.forEach(group => {
                if (group.id === groupId) {
                    success = true;
                }
            });
        }
        return success;
    }
}
