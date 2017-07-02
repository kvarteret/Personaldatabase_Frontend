import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Account, RegisterAccount, LoginAccount, AccountStatus, ChangeUserRoleModel } from './../models/account';
import { Router } from '@angular/router';
import { ServerService } from './server.service';
import { Constants } from 'app/constants';
import { MdSnackBar } from '@angular/material';
import { Gruppe, GruppeAssoc } from 'app/models/grupper';


@Injectable()
export class AccountService {
    private server: string;
    public token: string;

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
        private http: Http,
        private router: Router,
        private ss: ServerService,
        public snackBar: MdSnackBar
    ) {
        this.dataStore = {
            selectedAccount: null,
            accountList: [],
            loggedInAccount: null
        };

        this.server = this.ss.server;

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
        return this.http.post(this.server + 'account/createtoken', body, this.ss.usePostAnonReqOpts())
            .toPromise()
            .then(response => {
                const token = response.json() && response.json().token;
                if (token) {
                    this.token = token;
                    localStorage.setItem(Constants.AuthToken, JSON.stringify({ Token: this.token }));
                    return this.loginAccount(account);
                } else {
                    return false;
                }

            }).catch(error => {
                console.log(error);
                return false;
            });
    }

    loginAccount(account: LoginAccount) {
        const body = JSON.stringify(account);
        return this.http.post(this.server + 'account/login', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                const loggedInAccount: Account = response.json();
                loggedInAccount.rememberMe = account.rememberMe;
                this.setLoggedInAccount(loggedInAccount);
                localStorage.setItem(Constants.CurrentUser, JSON.stringify(loggedInAccount));
                this.dataStore.loggedInAccount = loggedInAccount;
                this._loggedInAccount.next(Object.assign({}, this.dataStore).loggedInAccount);
                return true;
            })
            .catch(error => {
                console.log(error);
                return false;
            });
    }

    logout() {
        const obj = {};
        const body = JSON.stringify(obj);
        this.http.post(this.server + 'account/logout', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(result => {
                localStorage.removeItem(Constants.AuthToken);
                this.router.navigate(['/login']);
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
        return this.http.post(this.server + 'account/register', body, this.ss.usePostAnonReqOpts())
            .toPromise()
            .then(result => {
                const accountId = result.text;
            })
            .catch(error => {
                console.log(error);
            });
    }

    changePassword(oldPassword, newPassword) {
        const obj = {
            oldpassword: oldPassword,
            newpassword: newPassword,
            username: this.dataStore.loggedInAccount.username
        };

        const body = JSON.stringify(obj);
        return this.http.post(this.server + 'account/changepassword', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .catch(error => {
                this.handleError(error);
            });
    }

    getAssocGrupperForCurrentUser() {
        const user = JSON.parse(localStorage.getItem(Constants.CurrentUser));
        return this.http.get(this.server + 'grupper/getassociatedgrupper/' + user.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    /**
     * Functionality for other accounts, not logged in.
     */

    getAllAccounts() {
        this.http.get(this.server + 'account/getall', this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(accounts => {
                const decoded = accounts.json();
                this.setAccounts(decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }

    forgotPassword(username: string): any {
        const uncoded = {
            username: username
        };

        const body = JSON.stringify(uncoded);
        console.log(body);
        return this.http.post(this.server + 'account/forgotpassword', body, this.ss.usePostAnonReqOpts())
            .toPromise()
            .catch(error => {
                this.handleError(error);
            });
    }

    resetPassword(username: string, password: string, code: string) {
        const uncoded = {
            username: username,
            password: password,
            code: code,
        };

        const body = JSON.stringify(uncoded);
        return this.http.post(this.server + 'account/resetpassword', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then( response => {
                return response;
            })
            .catch(error => {
                this.handleError(error);
                return error;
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
        return this.http.post(this.server + 'account/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                if (status = '200') {
                    this.snackBar.open('Brukeren er oppdatert.', null, {
                        duration: 5000
                    });
                } else {
                    this.snackBar.open('Noe gikk gale, prøv igjen senere.', null, {
                        duration: 5000
                    });
                }
            })
            .catch(error => {
                this.handleError(error);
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
        return this.http.get(this.server + 'account/remove/' + account.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    /**
     * Support Methods
     */

    changeAccountStatus(newRole) {
        const body = JSON.stringify(newRole);
        return this.http.post(this.server + 'authority/changeuserstatus', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .catch();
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
        return this.http.get(this.server + 'grupper/getassociatedgrupper/' + id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    handleError(error: any): Promise<any> {
        console.error('An error occurred', error);
        return Promise.reject(error.message || error);
    }

    pingAsTilskuer() {
        return this.http.get(this.server + 'debug/pingastilskuer', this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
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
