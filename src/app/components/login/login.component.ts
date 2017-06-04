import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { MdSnackBar } from '@angular/material';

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
    public snackBar: MdSnackBar
  ) { }

  ngOnInit() {
  }


  logIn() {
    let that = this;
    this.loggingIn = true;
    if (this.credentials.name == "kristoffer.aalhus@gmail.com") {
      setTimeout(function () {
        that.router.navigate(['frame']);
      }, 1000);
    }
    else {
      this.openSnackBar();
      this.loggingIn = false;
    }
  }
  openSnackBar() {
    this.snackBar.open('Feil brukernavn eller passord!', null, {
      duration: 2000,
    });
  }


}
