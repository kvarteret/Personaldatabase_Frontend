import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { MdSnackBar } from '@angular/material';
import { AccountService } from './../../services/account.service';
import { LoginAccount } from './../../models/account';
import { Constants } from 'app/constants';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    loggingIn: boolean = false;
    credentials = { name: '', password: '' };
    rememberMe: boolean;
    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        private accService: AccountService
    ) { }

    ngOnInit() {
        this.runStartupCheck(); 
    }


    runStartupCheck(){
        let user; 
        if (localStorage.getItem(Constants.CurrentUser) != (undefined || null)) {
            user = JSON.parse(localStorage.getItem(Constants.CurrentUser));
            let account = JSON.parse(user.Account); 
            console.log(account); 
            this.credentials.name = account.username;
            this.rememberMe = account.rememberMe;
        }
        if(localStorage.getItem(Constants.AuthToken) != (undefined || null)){
            this.router.navigate(['/frame']); 
        };         
    }
    logIn() {
        this.loggingIn = true;
        const account = new LoginAccount();
        account.username = this.credentials.name;
        account.password = this.credentials.password;
        account.rememberMe = this.rememberMe;
        this.accService.createToken(account)
            .then(result => {
                if (!result) {
                    this.loggingIn = false;
                    this.openSnackBar();
                }
                else {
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
