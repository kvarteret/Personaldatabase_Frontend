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
import { Gruppe } from 'app/models/grupper';


@Injectable()
export class AccountService {
    private server: string;
    public token: string;

    private dataStore: {
        selectedAccount: Account,
        AccountList: Account[],
        LoggedInAccount: Account,
    };

    selectedAccount: Observable<Account>;
    private _selectedAccount: BehaviorSubject<Account>;

    AccountList: Observable<Account[]>;
    private _AccountList: BehaviorSubject<Account[]>;

    LoggedInAccount: Observable<Account>;
    private _LoggedInAccount: BehaviorSubject<Account>;

    constructor(
        private http: Http,
        private router: Router,
        private ss: ServerService,
        public snackBar: MdSnackBar
    ) {
        this.dataStore = {
            selectedAccount: null,
            AccountList: [],
            LoggedInAccount: null
        };

        this.server = this.ss.server;

        this._selectedAccount = new BehaviorSubject<Account>(null);
        this.selectedAccount = this._selectedAccount.asObservable();

        this._AccountList = new BehaviorSubject<Account[]>(null);
        this.AccountList = this._AccountList.asObservable();

        this._LoggedInAccount = new BehaviorSubject<Account>(null);
        this.LoggedInAccount = this._LoggedInAccount.asObservable();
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
                this.dataStore.LoggedInAccount = loggedInAccount;
                this._LoggedInAccount.next(Object.assign({}, this.dataStore).LoggedInAccount);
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
        this.dataStore.LoggedInAccount = account;
        this._LoggedInAccount.next(Object.assign({}, this.dataStore).LoggedInAccount);
    }

    setLoggedInAccount(account: Account) {
        sessionStorage.setItem('loggedInAccount', JSON.stringify(account));
    }

    setAccounts(Accounts) {
        this.dataStore.AccountList = Accounts;
        this._AccountList.next(Object.assign({}, this.dataStore).AccountList);
    };

    selectAccount(Account: Account) {
        this.dataStore.selectedAccount = Account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount);
        sessionStorage.setItem('SelectedAccount', JSON.stringify(Account));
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
            username: this.dataStore.LoggedInAccount.username
        };

        const body = JSON.stringify(obj);
        return this.http.post(this.server + 'account/changepassword', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .catch(error => {
                this.handleError(error);
            });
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
        for (let i = 0; i < this.dataStore.AccountList.length; i++) {
            if (account.id === this.dataStore.AccountList[i].id) {
                this.dataStore.AccountList[i] = account;
                this._AccountList.next(Object.assign({}, this.dataStore).AccountList);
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

    DeleteAccount(account: Account) {
        const result = false;
        for (let i = 0; i < this.dataStore.AccountList.length; i++) {
            if (account.id === this.dataStore.AccountList[i].id) {
                this.dataStore.AccountList.splice(i, 1);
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
        for (let i = 0; i < this.dataStore.AccountList.length; i++) {
            if (newRole.UserId === this.dataStore.AccountList[i].id) {
                this.dataStore.AccountList[i].id = newRole.UserId;
                this._AccountList.next(Object.assign({}, this.dataStore).AccountList);
            }
        }
    }

    getAssociatedGrupper(id: number) {
        return this.http.get(this.server + 'grupper/getassociatedgrupper/' + id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    getAssocGrupperForCurrentUser() {
        const user = JSON.parse(localStorage.getItem(Constants.CurrentUser));
        return this.http.get(this.server + 'grupper/getassociatedgrupper/' + user.id, this.ss.useGetAuthReqOpts())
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

    getAuthLevel() {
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

    isValidGroupAdmin(groupId: number, associatedGroups: Gruppe[]) {
    if (this.isAdmin()) {
            return true;
        }
        if (this.isGruppeadmin()) {
            associatedGroups.forEach(group => {
                if (group.id === groupId) {
                    return true;
                }
            });
        }
        return false;
    }
}
