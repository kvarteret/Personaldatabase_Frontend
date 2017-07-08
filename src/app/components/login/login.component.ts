import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MdSnackBar } from '@angular/material';
import { AccountService } from './../../services/account.service';
import { ServerService } from './../../services/server.service';
import { LoginAccount } from './../../models/account';
import { Constants, TokenConstants, RouteConstants } from 'app/constants';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    loggingIn = false;
    credentials = { username: '', password: '' };
    rememberMe: boolean;
    forgotPassword = false;

    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        private accService: AccountService,
        private server: ServerService
    ) { }

    ngOnInit() {
        //   this.runStartupCheck();
    }

    runStartupCheck() {
        let user;
        if (localStorage.getItem(Constants.CurrentUser) !== (undefined || null)) {
            user = JSON.parse(localStorage.getItem(Constants.CurrentUser));
            console.log(user);
            this.credentials.username = user.username;
            this.rememberMe = user.rememberMe;
        }
        if (localStorage.getItem(TokenConstants.AccessToken) !== (undefined || null)) {
            this.router.navigate([RouteConstants.Frame]);
        };
    }

    logIn() {
        this.loggingIn = true;
        const account = new LoginAccount();
        account.username = this.credentials.username;
        account.password = this.credentials.password;
        account.rememberMe = false;
        this.accService.createToken(account)
            .then(result => {
                if (!result) {
                    this.loggingIn = false;
                    this.openSnackBar();
                } else {
                    this.loggingIn = false;
                    this.accService.loginAccount(account).then(success => {
                        this.router.navigate([RouteConstants.Frame]);
                    });
                }
            })
            .catch(error => {
                this.loggingIn = false;
                this.openSnackBar();
            });
    }

    openSnackBar() {
        this.snackBar.open('Feil brukernavn eller passord!', null, {
            duration: 2000,
        });
    }

    openResetSnackBar() {
        this.forgotPassword = false;
        this.snackBar.open('Du vil nå motta en mail på epostadressen tilknyttet brukeren.', null, {
            duration: 5000
        });
    }

    resetPassword() {
        this.loggingIn = true;
        console.log(this.credentials.username);
        this.accService.forgotPassword(this.credentials.username)
            .then(result => {
                console.log('success');
                this.router.navigate([RouteConstants.PasswordReset]);
                this.openResetSnackBar();
            });
    }
}
