import { Component, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { MdSidenav, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';

import { AccountService } from './../../services/account.service';
import { GrupperService } from './../../services/grupper.service';
import { PersonalService } from './../../services/personal.service';
import { ScreenService } from './../../services/screen.service';
import { Account, AccountStatus } from './../../models/account';
import { Personal } from './../../models/personal';

@Component({
    selector: 'app-frame-component',
    templateUrl: './frame.component.html',
    styleUrls: ['./frame.component.scss']
})
export class FrameComponent implements OnInit {

    @ViewChild('sidenav') sidenav: MdSidenav;
    account: Account;
    status: string;
    matchedPersonel;
    displayedPersonel;
    personell: Personal[] = [];
    searchValue: string;
    widthValue: number;

    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        private as: AccountService,
        private gs: GrupperService,
        private ps: PersonalService,
        private ss: ScreenService
    ) {
        this.assignCopy();
        this.gs.getAllGrupper();
        this.ps.getPersonell();
        this.as.checkForLoggedInAccount();
        this.ss.checkForScreenSize();
    }

    ngOnInit() {
        this.as.LoggedInAccount.subscribe(result => {
            this.account = result;
            this.status = AccountStatus.accountStatusToRoleName(this.account.status);
        });

        this.ps.personell.subscribe(result => {
            this.personell = result;
        });
        this.widthValue = window.innerWidth;
    }

    onResize(event) {
        const innerWidth = event.target.innerWidth;
        this.widthValue = innerWidth;
        if (innerWidth <= 1149) {
            this.sidenav.close();
            this.sidenav.mode = 'over';
            this.ss.alterSmallScreenBool(true);
        }

        if (innerWidth >= 1150) {
            this.sidenav.mode = 'side';
            this.sidenav.open();
            this.ss.alterSmallScreenBool(false);
        }
    }
        redirect(destination: string) {
            if (this.widthValue < 1150 ) {
                this.sidenav.close();
            }
            this.router.navigate(['frame/' + destination]);
        }

        filterNames(value: string) {
            this.displayedPersonel = [];
            const that = this;
            if (!value) { that.matchedPersonel = Object.assign([], that.personell); } // when nothing has typed

            value = value.toLowerCase();
            if (value.split(' ').length < 2 || value.split(' ')[1] === '') {
                that.matchedPersonel = Object.assign([], that.personell).filter(
                    personell => (personell.fornavn.toLowerCase().indexOf(value) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(value) > -1));
            } else {
                const fornavn: string = value.split(' ')[0].toLowerCase();
                const etternavn: string = (value.substring(fornavn.length + 1, value.length)).toLowerCase();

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
            for (let i = 0; i < this.displayedPersonel.length; i++) {
                this.displayedPersonel[i].personal_bilde = '';
            }
        }

        fetchProfileThumb() {
            for (let i = 0; i < this.displayedPersonel.length; i++) {
                const k = i;
                this.displayedPersonel[i].personal_bilde = '';
                this.ps.getProfileImg(this.displayedPersonel[k], true)
                    .then(response => {
                        const obj = response.json();
                        if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                            this.displayedPersonel[k].personal_bilde = 'data:image/jpg;base64,' + obj.base64;
                        } else if (obj.filetype === 'png') {
                            this.displayedPersonel[k].personal_bilde = 'data:image/PNG;base64,' + obj.base64;
                        }
                    })
                    .catch(error => {
                    });
            }
        }

        navigateToProfile(personal: Personal) {
            console.log(personal);
            this.ps.selectPersonal(personal)
                .then(response => {
                    this.router.navigate(['/frame/edit-person']);
                });
        }

        logOut() {
            this.as.logout();
            this.router.navigate(['login']);
            this.snackBar.open('Du er logget ut', null, {
                duration: 2000
            });
        }
    }
