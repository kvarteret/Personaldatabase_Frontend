import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { MdSnackBar } from '@angular/material';
import { AuthorizationService } from './../../services/authorization.service';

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
        private as: AuthorizationService,
    ) { }

    ngOnInit() {
        this.as.checkForStoredBruker();
        if (localStorage.getItem('KvarteretInnlogging') != (null || undefined)) {
            let credentials = JSON.parse(localStorage.getItem('KvarteretInnlogging'));
            this.credentials.name = credentials.name;
            this.credentials.password = credentials.password;
            this.rememberMe = credentials.remembered; 
        }
    }

    logIn() {
        this.loggingIn = true; 
        this.as.login(this.credentials.name, this.credentials.password);
        if (this.rememberMe) {
            localStorage.setItem('KvarteretInnlogging', JSON.stringify({ name: this.credentials.name, password: this.credentials.password, remembered: this.rememberMe }));
        }
        else {
            localStorage.removeItem('KvarteretInnlogging');
        }
    }



    openSnackBar() {
        this.snackBar.open('Feil brukernavn eller passord!', null, {
            duration: 2000,
        });
    }


}
