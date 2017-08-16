import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Account, AccountRegisterModel, AccountLoginModel, AccountStatus } from './../models/account';
import { ServerService } from './server.service';
import { Gruppe, GruppeAssociatedModel } from 'app/models/grupper';
import { ExtendedHttpService } from 'app/services/http.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { LocalStorageConstants, RouteConstants, SessionConstants, EntityNameConstants } from 'app/constants';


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
        private snackBar: SnackBarService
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

    createToken(account: AccountLoginModel) {
        const body = JSON.stringify(account);
        return this.http.jsonPostNoAuth(this.ss.baseUrl + 'account/createtoken', body)
            .toPromise()
            .then(response => {
                const refreshToken = response.json() && response.json().refresh_token;
                if (refreshToken) {
                    localStorage.setItem(LocalStorageConstants.RefreshToken, refreshToken);
                }
                const accessToken = response.json() && response.json().access_token;
                if (accessToken) {
                    const expiration = response.json().expiration;
                    localStorage.setItem(LocalStorageConstants.AccessToken, accessToken);
                    localStorage.setItem(LocalStorageConstants.Expiration, expiration);
                    this.http.calculateExpirationDuration();
                    return this.loginAccount(account);
                }
            });
    }

    loginAccount(account: AccountLoginModel) {
        const body = JSON.stringify(account);
        return this.http.jsonPost(this.ss.baseUrl + 'account/login', body)
            .then(response => {
                const loggedInAccount: Account = response.json();
                loggedInAccount.rememberMe = account.rememberMe;
                this.setLoggedInAccount(loggedInAccount);
                localStorage.setItem(LocalStorageConstants.CurrentUser, JSON.stringify(loggedInAccount));
                this.dataStore.loggedInAccount = loggedInAccount;
                this._loggedInAccount.next(Object.assign({}, this.dataStore).loggedInAccount);
                return true;
            });
    }

    logout() {
        const obj = {};
        const body = JSON.stringify(obj);
        this.http.post(this.ss.baseUrl + 'account/logout', body)
            .toPromise()
            .then(result => {
                localStorage.removeItem(LocalStorageConstants.AccessToken);
                localStorage.removeItem(LocalStorageConstants.RefreshToken);
                localStorage.removeItem(LocalStorageConstants.Expiration);
                sessionStorage.clear();
                this.router.navigate([RouteConstants.Login]);
            });
    }

    /**
     * Functionality for the logged-in user.
     */

    checkForLoggedInAccount() {
        const account = JSON.parse(sessionStorage.getItem(SessionConstants.LoggedInUser));
        this.dataStore.loggedInAccount = account;
        this._loggedInAccount.next(Object.assign({}, this.dataStore).loggedInAccount);
    }

    setLoggedInAccount(account: Account) {
        sessionStorage.setItem(SessionConstants.LoggedInUser, JSON.stringify(account));
    }

    setAccounts(accounts) {
        this.dataStore.accountList = accounts;
        this._accountList.next(Object.assign({}, this.dataStore).accountList);
    };

    selectAccount(account: Account) {
        this.dataStore.selectedAccount = account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount);
        sessionStorage.setItem(SessionConstants.SelectedUser, JSON.stringify(account));
    }

    checkForSelectedAccount() {
        const account = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedUser));
        this.dataStore.selectedAccount = account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount);
    }

    registerAccount(account: AccountRegisterModel) {
        const body = JSON.stringify(account);
        return this.http.jsonPost(this.ss.baseUrl + 'account/register', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.User);
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.User);
                }
            });
    }

    changePassword(oldPassword, newPassword) {
        const obj = {
            oldpassword: oldPassword,
            newpassword: newPassword,
            username: this.dataStore.loggedInAccount.username
        };

        const body = JSON.stringify(obj);
        return this.http.jsonPost(this.ss.baseUrl + 'account/changepassword', body);
    }

    getAssocGrupperForCurrentUser() {
        const user = JSON.parse(localStorage.getItem(LocalStorageConstants.CurrentUser));
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/getassociatedgrupper/' + user.id);
    }

    /**
     * Functionality for other accounts, not logged in.
     */

    getAllAccounts() {
        this.http.extendedGet(this.ss.baseUrl + 'account/getall')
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
        return this.http.jsonPostNoAuth(this.ss.baseUrl + 'account/forgotpassword', body);
    }

    resetPassword(username: string, password: string, code: string) {
        const uncoded = {
            username: username,
            password: password,
            code: code,
        };

        const body = JSON.stringify(uncoded);
        return this.http.jsonPost(this.ss.baseUrl + 'account/resetpassword', body)
            .then( response => {
                return response;
            });
    }

    private updateAccountInDataStore(account: Account): void {
        for (let i = 0; i < this.dataStore.accountList.length; i++) {
            if (account.id === this.dataStore.accountList[i].id) {
                this.dataStore.accountList[i] = account;
                this._accountList.next(Object.assign({}, this.dataStore).accountList);
            }
        }
    }

    updateAccount(account: Account): Promise<boolean> {
        const body = JSON.stringify(account);
        return this.http.jsonPost(this.ss.baseUrl + 'account/update', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.User);
                    this.updateAccountInDataStore(account);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.User);
                }
                return false;
            });
    }

    private removeAccountFromDataStore(account: Account): void {
        for (let i = 0; i < this.dataStore.accountList.length; i++) {
            if (account.id === this.dataStore.accountList[i].id) {
                this.dataStore.accountList.splice(i, 1);
            }
        }
    }

    deleteAccount(account: Account): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'account/remove/' + account.id).then(response => {
                if (response.ok) {
                    this.removeAccountFromDataStore(account);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.User);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.User);
                }
                return false;
            });
    }

    /**
     * Support Methods
     */

    changeAccountStatus(newRole) {
        const body = JSON.stringify(newRole);
        return this.http.jsonPost(this.ss.baseUrl + 'authority/changeuserstatus', body);
    }

    updateAfterStatusChange(newRole) {
        for (let i = 0; i < this.dataStore.accountList.length; i++) {
            if (newRole.UserId === this.dataStore.accountList[i].id) {
                this.dataStore.accountList[i].id = newRole.UserId;
                this._accountList.next(Object.assign({}, this.dataStore).accountList);
            }
        }
    }

    getAssociatedGrupper(id: number): Promise<GruppeAssociatedModel[]> {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/getassociatedgrupper/' + id)
            .then(response => {
                if (response.ok) {
                    return response.json();
                }
            });
    }

    private getAuthLevel() {
        const user: Account = JSON.parse(localStorage.getItem(LocalStorageConstants.CurrentUser));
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

    isValidGroupAdmin(groupId: number, associatedGroups: GruppeAssociatedModel[]) {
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
