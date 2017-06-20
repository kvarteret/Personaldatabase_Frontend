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
  matchedPersonel;
  displayedPersonel;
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
  }

  filterNames(value:string) {
    if (!value) this.assignCopy(); //when nothing has typed

    value = value.toLowerCase();

    if(value.split(' ').length <2 || value.split(' ')[1] == ''){
      console.log(value);
      this.matchedPersonel = Object.assign([], this.personell).filter(
        personell  => (personell.fornavn.toLowerCase().indexOf(value) > -1 ||
        personell.etternavn.toLowerCase().indexOf(value) > -1));
    } else {
      console.log('value in else:' + value)
      let fornavn: string = value.split(' ')[0].toLowerCase();
      let etternavn: string = (value.substring(fornavn.length+1, value.length)).toLowerCase();
      console.log('fornavn in else:' + fornavn);
      console.log('etternavn in else:' + etternavn);

      this.matchedPersonel = Object.assign([], this.personell).filter(
        personell  => ((personell.fornavn.toLowerCase().indexOf(fornavn) > -1 ||
        personell.etternavn.toLowerCase().indexOf(fornavn) > -1)) && 
        (personell.fornavn.toLowerCase().indexOf(etternavn) > -1 ||
        //personell.fornavn.toLowerCase().indexOf(fornavn + etternavn) > -1 ||
        //personell.etternavn.toLowerCase().indexOf(fornavn + etternavn) > -1 ||
        personell.etternavn.toLowerCase().indexOf(etternavn) > -1)) ;
    }

      this.displayedPersonel = this.matchedPersonel.splice(0, 8);
      //this.fetchProfileThumb(); 
    }
  
  assignCopy() {
    this.matchedPersonel = Object.assign([], this.personell);
  }

  fetchProfileThumb(){
    
    for(var i = 0; i < this.displayedPersonel.length; i++ ){
      let k = i;
      this.ps.getPersonalThumb(this.displayedPersonel[k])
      .then(response =>{
        console.log(response); 
      })
  

    }
  }

  navigateToProfile(personal: Personal){
console.log(personal)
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
