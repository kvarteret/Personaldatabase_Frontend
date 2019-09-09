import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AccountService } from './../../services/account.service';
import { ServerService } from './../../services/server.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { AccountLoginModel } from './../../models/account';
import { LocalStorageConstants, RouteConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    loggingIn = false;
    credentials = { username: '', password: '', rememberMe: false };
    forgotPassword = false;

    constructor(
        private router: Router,
        private snackBar: SnackBarService,
        private accService: AccountService,
        private server: ServerService
    ) { }

    ngOnInit() {
        this.runStartupCheck();
    }

    runStartupCheck() {
        const user = JSON.parse(localStorage.getItem(LocalStorageConstants.CurrentUser));

        if (user && user.rememberMe) {
            this.credentials.username = user.username;
            this.credentials.rememberMe = user.rememberMe;
        }
    }

    logIn() {
        this.loggingIn = true;
        const account = new AccountLoginModel();
        if (this.validateEmail(this.credentials.username)) {
            account.email = this.credentials.username;
        } else {
            account.username = this.credentials.username;
        }
        account.password = this.credentials.password;
        account.rememberMe = this.credentials.rememberMe;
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
        this.snackBar.showCustomFeedback('Feil brukernavn eller passord!');
    }

    openResetSnackBar() {
        this.forgotPassword = false;
        this.snackBar.showCustomFeedback('Du vil nå motta en mail på epostadressen tilknyttet brukeren.', 5000);
    }

    resetPassword() {
        this.loggingIn = true;
        this.accService.forgotPassword(this.credentials.username)
        .then(result => {
            this.router.navigate([RouteConstants.PasswordReset]);
            this.openResetSnackBar();
        })
        .catch(error => {
            this.loggingIn = false;
            this.snackBar.showCustomFeedback('Fant ikke brukernavn i databasen.', 5000);
        });
    }

    private validateEmail(email) {
        const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
    }
}
