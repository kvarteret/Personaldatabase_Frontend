import { Component, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { MdSidenav, MdSnackBar } from '@angular/material';
import { Router } from "@angular/router";

import { AccountService } from './../../services/account.service';
import { GrupperService } from './../../services/grupper.service';
import { PersonalService } from './../../services/personal.service';
import { Account } from './../../models/account';
import { Personal } from './../../models/personal';
@Component({
  selector: 'frame-component',
  templateUrl: './frame.component.html',
  styleUrls: ['./frame.component.scss']
})
export class FrameComponent implements OnInit {

  @ViewChild('sidenav') sidenav: MdSidenav;
  account: Account;
  matchedUsers;
  personell: Personal[] = [];

  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    private as: AccountService,
    private gs: GrupperService,
    private ps: PersonalService
  ) {
    this.assignCopy();
    this.gs.getAllGrupper();
    this.ps.getPersonell();
    this.as.checkForLoggedInAccount();
  }

  ngOnInit() {
    this.as.LoggedInAccount.subscribe(result => {
      this.account = result;
    });

    this.ps.personell.subscribe(result => {
      this.personell = result;
    });
  }

  redirect(destination: string) {
    this.router.navigate(['frame/' + destination]);
    this.sidenav.close();
  }

  filterNames(value) {
    if (!value) this.assignCopy(); //when nothing has typed
    if (value.includes(' ')) {
      let nameArray = value.split(' ');
      let firstName = nameArray[0];
      let lastName = nameArray[nameArray.length - 1];

      if (lastName == '') { lastName = nameArray[nameArray.length - 2]; }
      this.matchedUsers = Object.assign([], this.personell).filter(
        personell  => (personell.fornavn.toLowerCase().indexOf(firstName.toLowerCase()) > -1) &&
          personell.etternavn.toLowerCase().indexOf(lastName.toLowerCase()) > -1);
      this.matchedUsers = this.matchedUsers.splice(0, 4);
    }
    else {
      this.matchedUsers = Object.assign([], this.personell).filter(
        personell => personell.etternavn.toLowerCase().indexOf(value.toLowerCase()) > -1);
      this.matchedUsers = this.matchedUsers.splice(0, 4);
    }
  }
  assignCopy() {
    this.matchedUsers = Object.assign([], this.personell);
  }

  navigateToProfile(personal: Personal){

    this.ps.selectPersonal(personal)
    .then(response =>{
        this.router.navigate(['/frame/edit-person']); 
    })
    // .then(
    // this.router.navigate(['/frame/edit-person'])
    // ); 
  }

  logOut() {
    //logg ut av app.
    this.as.logout();
    this.router.navigate(['login']);
    this.snackBar.open('Du er logget ut', null, {
      duration: 2000
    })
  }
}
