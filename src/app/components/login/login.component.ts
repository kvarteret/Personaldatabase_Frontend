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

  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    private as: AuthorizationService,
  ) { }

  ngOnInit() {
    this.as.checkForStoredBruker(); 
  }

  logIn() {
  this.as.login(this.credentials.name, this.credentials.password);   
  }

  

  openSnackBar() {
    this.snackBar.open('Feil brukernavn eller passord!', null, {
      duration: 2000,
    });
  }


}
