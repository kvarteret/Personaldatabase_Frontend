import { Component, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { MdSidenav, MdSnackBar } from '@angular/material';
import { Router } from "@angular/router";

import { AccountService } from './../../services/account.service';
import { GrupperService } from './../../services/grupper.service'; 
import { PersonalService } from './../../services/personal.service'; 
@Component({
  selector: 'frame-component',
  templateUrl: './frame.component.html',
  styleUrls: ['./frame.component.scss']
})
export class FrameComponent implements OnInit {

  @ViewChild('sidenav') sidenav: MdSidenav;
  profileLetter: string; 
  matchedUsers;
  users = [
    { name: 'Emil Knudsen Pamer', phone: '+47 473 26 616' },
    { name: 'Kristoffer Aalhus', phone: '+47 999 92 222' },
    { name: 'Simen Karlsen', phone: '+47 999 92 222' },
    { name: 'Simen Skaret Karlsen', phone: '+47 999 92 222' },
    { name: 'Emil Pamer', phone: '+47 999 92 222' },
    { name: 'Joar Midtun', phone: '+47 999 92 222' },
    { name: 'Joar', phone: '+47 999 92 222' },
    { name: 'Joar Emil Kristoffersen', phone: '+47 999 92 222' },
    { name: 'Emil Kristoffersen', phone: '+47 999 92 222' },
    { name: 'Joar Simensen', phone: '+47 999 92 222' }
  ];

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

  ngOnInit(){
    this.as.LoggedInAccount.subscribe(result =>{
      let fullname = result.name;
      this.profileLetter = fullname;  
      console.log(this.profileLetter); 
      console.log(4 + 3); 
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
      this.matchedUsers = Object.assign([], this.users).filter(
        user => (user.name.toLowerCase().indexOf(firstName.toLowerCase()) > -1) &&
          user.name.toLowerCase().indexOf(lastName.toLowerCase()) > -1);
      this.matchedUsers = this.matchedUsers.splice(0, 4);
    }
    else {
      this.matchedUsers = Object.assign([], this.users).filter(
        user => user.name.toLowerCase().indexOf(value.toLowerCase()) > -1);
      this.matchedUsers = this.matchedUsers.splice(0, 4);
    }
  }
  assignCopy() {
    this.matchedUsers = Object.assign([], this.users);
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
