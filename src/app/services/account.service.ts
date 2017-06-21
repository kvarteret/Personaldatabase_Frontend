import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Account, RegisterAccount, LoginAccount, AccountStatus } from './../models/account';
import { Router } from '@angular/router';
import { ServerService } from './server.service'; 
import { Constants } from 'app/constants';
import { MdSnackBar } from '@angular/material'; 
import { StatusPipe} from './../pipes/status-pipe'; 

@Injectable()
export class AccountService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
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
        public snackBar: MdSnackBar,
        private statusPipe: StatusPipe) {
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
        let body = JSON.stringify(account);
        console.log(body);
        return this.http.post(this.server + "account/createtoken", body, this.options)
            .toPromise()
            .then(response => {
                let token = response.json() && response.json().token;
                if (token) {
                    this.token = token;
                    return this.loginAccount(account);
                }
                else {
                    return false;
                }

            }).catch(error => {
                console.log(error)
                return false;
            });
    }

    loginAccount(account: LoginAccount) {
        const body = JSON.stringify(account);
        return this.http.post('http://dev.duodomain.no/api/' + 'account/login', body, this.options)
            .toPromise()
            .then(response => {
                let loggedInAccount: Account = response.json();
                loggedInAccount.rememberMe = account.rememberMe;
                this.setLoggedInAccount(loggedInAccount);
                localStorage.setItem(Constants.CurrentUser, JSON.stringify(loggedInAccount));
                localStorage.setItem(Constants.AuthToken, JSON.stringify({ Token: this.token }));
                this.dataStore.LoggedInAccount = loggedInAccount;
                this._LoggedInAccount.next(Object.assign({}, this.dataStore).LoggedInAccount);
                return true;
            })
            .catch(error => {
                console.log(error);
                return false;
            })
    }

    logout() {
        let obj = {};
        let body = JSON.stringify(obj);
        this.http.post(this.server + 'account/logout', body, this.options)
            .toPromise()
            .then(result => {
                localStorage.removeItem(Constants.AuthToken);
                this.router.navigate(['/login']);
            })
    }


    /**
     * Functionality for the logged-in user.
     */

    checkForLoggedInAccount() {
        let account = JSON.parse(sessionStorage.getItem('loggedInAccount'));
        this.dataStore.LoggedInAccount = account;
        this._LoggedInAccount.next(Object.assign({}, this.dataStore).LoggedInAccount);
    }

    setLoggedInAccount(account: Account) {
        sessionStorage.setItem('loggedInAccount', JSON.stringify(account));
    }

    setAccounts(Account) {
        this.dataStore.AccountList = Account;
        console.log();
        this._AccountList.next(Object.assign({}, this.dataStore).AccountList);
    };

    selectAccount(Account: Account) {
        this.dataStore.selectedAccount = Account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount);
        sessionStorage.setItem('SelectedAccount', JSON.stringify(Account)); 
    }

    checkForSelectedAccount(){
        let account = JSON.parse(sessionStorage.getItem('SelectedAccount')); 
        this.dataStore.selectedAccount = account;
        this._selectedAccount.next(Object.assign({}, this.dataStore).selectedAccount); 
    }

    registerAccount(account: RegisterAccount) {
        const body = JSON.stringify(account);
        return this.http.post(this.server + 'account/register', body, this.options)
            .toPromise()
            .then(result => {
                const accountId = result.text;
            })
            .catch(error => {
                console.log(error);
            });
    }

    changePassword(oldPassword, newPassword) {
        let obj = {
            oldpassword: oldPassword,
            newpassword: newPassword,
            username: this.dataStore.LoggedInAccount.username
        };

        let body = JSON.stringify(obj);
        return this.http.post(this.server + 'account/changepassword', body, this.options)
            .toPromise()
            .catch(error => {
                this.handleError(error);
            })
    }


    /**
     * Functionality for other accounts, not logged in.
     */

    getAllAccounts() {
        this.http.get(this.server + 'account/getall')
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
        let uncoded = {
            username: username
        };

        let body = JSON.stringify(uncoded);
        console.log(body);
        return this.http.post(this.server + 'account/forgotpassword', body, this.options)
            .toPromise()
            .catch(error => {
                this.handleError(error);
            })
    }

    resetPassword(username: string, password: string, code: string) {
        let uncoded = {
            username: username,
            password: password,
            code: code,
        };

        let body = JSON.stringify(uncoded);
        return this.http.post(this.server + 'account/resetpassword', body, this.options)
            .toPromise()
            .catch(error => {
                this.handleError(error);
            })
    }
    

    updateAccount(account: Account) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.AccountList.length; i++) {
            if (account.id == this.dataStore.AccountList[i].id) {
                this.dataStore.AccountList[i] = account;
                this._AccountList.next(Object.assign({}, this.dataStore).AccountList);           
            }
        }
        
        return this.updateAccountBackend(account);
    }

    updateAccountBackend(account: Account) {
        let body = JSON.stringify(account); 
       return this.http.post(this.server + "account/update",body, this.options)
        .toPromise()
        .then(response =>{
            if(status = '200'){
             this.snackBar.open('Brukeren er oppdatert.', null, {
                duration:5000
            });   
        }
        else {
            this.snackBar.open('Noe gikk gale, prøv igjen senere.', null, {
                duration:5000
            })
        }
        })
        .catch(error => {
            this.handleError(error); 
        }); 
    }

    DeleteAccount(account: Account) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.AccountList.length; i++) {
            if (account.id == this.dataStore.AccountList[i].id) {
                this.dataStore.AccountList.splice(i, 1);
            }
        }
        return this.deleteAccountBackend(account); 
    }

    deleteAccountBackend(account: Account){
        return this.http.get(this.server + 'account/remove/' + account.id)
        .toPromise()
        .catch(); 
    }
    /**
     * Support Methods 
     */

 
    changeAccountStatus(account: Account){
        let status;
        
        if(account.status == 0 ){
            status = "Admin"; 
        }
        else if(account.status == 1){
            status = "Gruppeadmin"
        }
        else{
            status = "Tilskuer"
        }

        let roleModel= {
            rolename: status, 
            userid: account.id
        }

        
        let body = JSON.stringify(roleModel); 
        return this.http.post(this.server + 'role/changeuserstatus', body, this.options)
        .toPromise()
        .catch(); 
    }

    handleError(error: any): Promise<any> {
        console.error('An error occurred', error);
        return Promise.reject(error.message || error);
    }
}
