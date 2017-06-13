import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { MdSnackBar } from '@angular/material';
import { AccountService } from './../../services/account.service';
import { LoginAccount } from './../../models/account';
import { Constants } from 'app/constants';

@Component({
    selector: 'app-forgot-password',
    templateUrl: './forgot-password.component.html',
    styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {
    loggingIn: boolean = false;
    credentials = { username: '', password: '' };
    rememberMe: boolean;
    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        private accService: AccountService
    ) { }

    ngOnInit() {
       this.runStartupCheck();
    }


    runStartupCheck() {
        let user;
        if (localStorage.getItem(Constants.CurrentUser) != (undefined || null)) {
            user = JSON.parse(localStorage.getItem(Constants.CurrentUser));
            console.log(user); 
            this.credentials.username = user.username;
            this.rememberMe = user.rememberMe;
        }
        if (localStorage.getItem(Constants.AuthToken) != (undefined || null)) {
            this.router.navigate(['/frame']);
        };
    }
    logIn() {
        this.loggingIn = true;
        const account = new LoginAccount();
        account.username = this.credentials.username;
        account.password = this.credentials.password;
        account.rememberMe = this.rememberMe;
        this.accService.createToken(account)
            .then(result => {
                if (!result) {
                    this.loggingIn = false;
                    this.openSnackBar();
                }
                else {
                    this.loggingIn = false;
                    this.router.navigate(['/frame']);
                }
            })
            .catch(error => {
                this.openSnackBar();
            })
    }

    openSnackBar() {
        this.snackBar.open('Feil brukernavn eller passord!', null, {
            duration: 2000,
        });
    }


}
