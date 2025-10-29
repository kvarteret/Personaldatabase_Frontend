import { Component, ViewChild, OnInit } from '@angular/core';
import { MatSidenav } from '@angular/material';
import { Router } from '@angular/router';

import { AccountService } from './../../services/account.service';
import { GrupperService } from './../../services/grupper.service';
import { PersonalService } from './../../services/personal.service';
import { ScreenService } from './../../services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { timer } from './../../services/stopwatch';
import { Account, AccountStatus } from './../../models/account';
import { Personal, getFullName } from './../../models/personal';
import { Constants, RouteConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-frame-component',
    templateUrl: './frame.component.html',
    styleUrls: ['./frame.component.scss']
})
export class FrameComponent implements OnInit {

    @ViewChild('sidenav') sidenav: MatSidenav;
    account: Account;
    status: string;
    matchedPersonel: Personal[] = [];
    displayedPersonel: Personal[] = [];
    personell: Personal[] = [];
    searchValue: string;
    widthValue: number;
    fetchThumbs = true;
    fetchThumbsTimer = timer();

    constructor(
        private router: Router,
        private snackBar: SnackBarService,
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
        this.as.loggedInAccount.subscribe(result => {
            this.account = result;
            this.status = AccountStatus.accountStatusToRoleName(this.account.status);
        });

        this.ps.personell.subscribe(result => {
            this.personell = result;
            this.displayedPersonel = [];
            this.assignCopy();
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

    redirect(destination: number) {
        if (this.widthValue < 1150) {
            this.sidenav.close();
        }
        let route = null;
        switch (destination) {
            case 0:
                route = RouteConstants.Personnel;
                break;
            case 1:
                route = RouteConstants.Groups;
                break;
            case 2:
                route = RouteConstants.Courses;
                break;
            case 3:
                route = RouteConstants.Users;
                break;
            case 4:
                route = RouteConstants.Profile;
                break;
            case 5:
                route = RouteConstants.Home;
                break;
        }
        this.router.navigate([RouteConstants.Frame + '/' + route]);
    }

    filterNames(value: string) {
        this.fetchThumbs = false;
        this.fetchThumbsTimer = timer();
        this.displayedPersonel = [];
        if (value === '') {
            this.displayedPersonel = this.personell.slice(0, 10);
            return;
        }
        value = value.trim().toLowerCase();

        if (!value.includes(' ')) {
            for (let i = 0; i < this.personell.length; i++) {
                const person = this.personell[i];
                if (person.fornavn.toLowerCase().startsWith(value) || person.etternavn.toLowerCase().includes(value)) {
                    if (!this.displayedPersonel.includes(person)) {
                        this.displayedPersonel.push(person);
                    }
                }
                if (this.displayedPersonel.length === 9) {
                    break;
                }
            }
        } else {
            const navn = value.split(' ');
            const fornavn = navn[0].toLowerCase();
            const restenAvNavnet = navn.slice(1, navn.length);

            for (let i = 0; i < this.personell.length; i++) {
                const person = this.personell[i];

                // Sjekk om fornavn matcher
                if (person.fornavn.toLowerCase().startsWith(fornavn)) {
                    // Sjekk om resten av navnet (mellomnavn + etternavn) matcher etternavn-feltet
                    const etternavnTekst = person.etternavn.toLowerCase();
                    
                    // Sjekk om etternavn-feltet inneholder alle ordene fra resten av søket
                    let alleOrdMatcher = true;
                    for (let j = 0; j < restenAvNavnet.length; j++) {
                        if (!etternavnTekst.includes(restenAvNavnet[j])) {
                            alleOrdMatcher = false;
                            break;
                        }
                    }
                    
                    if (alleOrdMatcher) {
                        if (!this.displayedPersonel.includes(person)) {
                            this.displayedPersonel.push(person);
                        }
                    }
                }
                if (this.displayedPersonel.length === 9) {
                    break;
                }
            }
        }
        setTimeout(handler => {
            if (this.fetchThumbsTimer.ms > Constants.ThumbTimerBuffer) {
                this.fetchThumbs = true;
            }
            this.fetchProfileThumb(0);
        }, Constants.ThumbTimerDelay);
    }

    assignCopy() {
        this.matchedPersonel = Object.assign([], this.personell);
    }

    clearThumbs() {
        for (let i = 0; i < this.displayedPersonel.length; i++) {
            this.displayedPersonel[i].personal_bilde = '';
        }
    }

    fetchProfileThumb(startIndex: number) {
        if (this.fetchThumbs) {
            console.log('FETCHED!');
            for (let i = startIndex; i < this.displayedPersonel.length; i++) {
                const k = i;
                this.displayedPersonel[i].personal_bilde = '';
                this.ps.getProfileImg(this.displayedPersonel[k], true)
                    .then(response => {
                        const obj = response.json();
                        this.displayedPersonel[k].personal_bilde = `data:image/${(obj.filetype)};base64,${obj.base64}`;
                        if (obj.filetype === 'azure') {
                          this.displayedPersonel[k].personal_bilde = obj.url;
                        }
                        // if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                        //      this.displayedPersonel[k].personal_bilde = 'data:image/jpg;base64,' + obj.base64;
                        //  } else if (obj.filetype === 'png') {
                        //      this.displayedPersonel[k].personal_bilde = 'data:image/PNG;base64,' + obj.base64;
                        //  }
                    })
                    .catch(error => {
                    });
            }
        } else {
            console.log('NOPE!');
        }
    }

    navigateToProfile(personal: Personal) {
        this.ps.getPersonal(personal.id)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
            });
    }

    logOut() {
        this.as.logout();
        this.router.navigate([RouteConstants.Login]);
        this.snackBar.showCustomFeedback('Du er nå logget ut.');
    }
}
