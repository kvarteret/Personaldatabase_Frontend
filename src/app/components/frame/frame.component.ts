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
    searchValue: string;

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

    filterNames(value: string) {
        this.displayedPersonel = [];
        let that = this;
        if (!value) { that.matchedPersonel = Object.assign([], that.personell); }//when nothing has typed

        value = value.toLowerCase();
        if (value.split(' ').length < 2 || value.split(' ')[1] == '') {
            that.matchedPersonel = Object.assign([], that.personell).filter(
                personell => (personell.fornavn.toLowerCase().indexOf(value) > -1 ||
                    personell.etternavn.toLowerCase().indexOf(value) > -1));
        } 
        else {
            let fornavn: string = value.split(' ')[0].toLowerCase();
            let etternavn: string = (value.substring(fornavn.length + 1, value.length)).toLowerCase();

            that.matchedPersonel = Object.assign([], that.personell).filter(
                personell => (
                    (personell.fornavn.toLowerCase().indexOf(fornavn) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(fornavn) > -1)) &&
                    (personell.fornavn.toLowerCase().indexOf(etternavn) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(etternavn) > -1)
            );
        }
        that.displayedPersonel = that.matchedPersonel.splice(0, 8);
        that.clearThumbs();
        that.fetchProfileThumb();
    }

    assignCopy() {
        this.matchedPersonel = Object.assign([], this.personell);
    }

    clearThumbs() {
        for (var i = 0; i < this.displayedPersonel.length; i++) {
            this.displayedPersonel[i].personal_bilde = '';
        }
    }

    fetchProfileThumb() {
        for (var i = 0; i < this.displayedPersonel.length; i++) {
            let k = i;
            this.displayedPersonel[i].personal_bilde = '';
            this.ps.getProfileImg(this.displayedPersonel[k], true)
                .then(response => {
                    let obj = response.json();
                    if (obj.filetype == "jpg" || obj.filetype == "jpeg") {
                        this.displayedPersonel[k].personal_bilde = "data:image/jpg;base64," + obj.base64;
                    }
                    else if (obj.filetype == "png") {
                        this.displayedPersonel[k].personal_bilde = "data:image/PNG;base64," + obj.base64;
                    }
                })
                .catch(error => {
                });
        }
    }

    navigateToProfile(personal: Personal) {
        console.log(personal)
        this.ps.selectPersonal(personal)
            .then(response => {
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
