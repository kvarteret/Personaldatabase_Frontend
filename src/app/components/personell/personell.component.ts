import { Component, OnInit, ViewChild } from '@angular/core';
import { MdDialog, MdDatepicker, DateAdapter } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { PersonalService } from './../../services/personal.service';
import { GrupperService } from './../../services/grupper.service';
import { AccountService } from './../../services/account.service';
import { KursService } from '../../services/kurs.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { timer } from '../../services/stopwatch';
import { Observable } from 'rxjs/Observable';
import { ScreenService } from './../../services/screen.service';
import { Personal, getFullName } from './../../models/personal';
import { Gruppe } from './../../models/grupper';
import { Kurs } from './../../models/kurs';
import { AvansertSok } from './../../models/avansert_sok';

import { DeleteDialogComponent } from './../../dialogs/delete-dialog/delete-dialog.component';
import { Constants, RouteConstants, EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    selector: 'app-personell',
    templateUrl: './personell.component.html',
    styleUrls: ['./personell.component.scss']
})
export class PersonellComponent implements OnInit {
    searching = false;
    hasSearched = false;
    advancedOptions = true;
    personell: Personal[] = [];
    sok: AvansertSok = new AvansertSok();
    grupper: Gruppe[];
    smallScreen: boolean;
    kurs: Kurs[];
    searchPersonell: Personal[] = [];
    searchPersonellSubset: Personal[] = [];
    selectedPersonellList: Personal[] = [];
    disableButton = false;
    filter = false;
    startDate: Date;
    startDate2: Date;
    isTilskuer: boolean;
    fetchThumbs = true;
    fetchThumbsTimer = timer();

    constructor(
        private location: Location,
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private as: AccountService,
        private ks: KursService,
        private ss: ScreenService,
        private dialog: MdDialog,
        private snackBar: SnackBarService,
        private dateAdapter: DateAdapter<Date>
    ) {
        this.dateAdapter.setLocale('nb-NO');
    }

    ngOnInit() {
        this.ps.personell.subscribe(result => {
            this.personell = result;
        });

        this.gs.getAllGrupper();
        this.gs.grupper.subscribe(result => {
            this.grupper = result;
        });

        this.ks.getAllKurs();
        this.ks.kurs.subscribe(result => {
            this.kurs = result;
        });

        this.ps.searchPersonell = null;
        this.selectedPersonellList = [];
        this.setDatePickerStart();

        this.isTilskuer = this.as.isTilskuer();

        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
        this.setExistingSearch();
    }

    setExistingSearch() {
        const existingSearch = sessionStorage.getItem(SessionConstants.AdvancedSearchP);
        if (existingSearch) {
            this.sok = JSON.parse(existingSearch);
            const searchPersonnel = JSON.parse(sessionStorage.getItem(SessionConstants.SearchPersonnelP));
            this.processSearchResults(searchPersonnel);
        }
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.searching = true;
        this.hasSearched = false;
        this.filter = false;
        this.sok.sessionKey = SessionConstants.AdvancedSearchP;
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
            const decoded = searchPersonell.json();
            this.processSearchResults(decoded);
        }).catch(error => {
            console.log(error);
        });
    }

    processSearchResults(searchPersonnel: Personal[]) {
        this.searchPersonell = searchPersonnel;
        if (this.searchPersonell != null) {
            this.searchPersonellSubset = this.searchPersonell.slice(0, 20);
            this.fetchProfileThumb(0);
        }
        this.searching = false;
        this.hasSearched = true;
        this.advancedOptions = false;
    }

    resetSearch() {
        this.sok = new AvansertSok();
        this.hasSearched = false;
        this.filter = false;
        this.advancedOptions = true;
        sessionStorage.removeItem(SessionConstants.AdvancedSearchP);
        sessionStorage.removeItem(SessionConstants.SearchPersonnelP);
    }

    openDeletePersonalDialog(personal: Personal) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: personal.fornavn + ' ' + personal.etternavn
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deletePerson(personal); };
        });
    }

    deletePerson(personal: Personal) {
        this.ps.removePersonal(personal).then(success => {
            if (success) {
                this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Person);
            } else {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Person);
            }
        });
    }

    editPersonal(personal: Personal): void {
        this.ps.getPersonal(personal.id)
            .then(result => {
                sessionStorage.removeItem(SessionConstants.TabEditPersonnel);
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
            });
    }

    newPersonal() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewPerson]);
    }

    next20() {
        this.searchPersonellSubset = this.searchPersonellSubset.concat(
            this.searchPersonell.slice(this.searchPersonellSubset.length, this.searchPersonellSubset.length + 20));
        if (this.searchPersonellSubset.length === this.searchPersonell.length) {
            this.disableButton = true;
        }
        this.fetchProfileThumb(this.searchPersonellSubset.length - 20);
    }

    includePersonal(personal: Personal) {
        if (!this.selectedPersonellList.includes(personal)) {
            this.selectedPersonellList[this.selectedPersonellList.length] = personal;
        } else {
            this.selectedPersonellList.splice(this.selectedPersonellList.indexOf(personal), 1);
        }
    }

    filterNames(value: string) {
        this.fetchThumbs = false;
        this.fetchThumbsTimer = timer();
        this.searchPersonellSubset = [];
        if (value === '') {
            this.filter = false;
            this.searchPersonellSubset = this.searchPersonell.slice(0, 20);
            return;
        } else {
            this.filter = true;
        }
        value = value.trim().toLowerCase();

        if (!value.includes(' ')) {
            for (let i = 0; i < this.searchPersonell.length; i++) {
                const person = this.searchPersonell[i];
                if (person.fornavn.toLowerCase().startsWith(value) || person.etternavn.toLowerCase().startsWith(value)) {
                    if (!this.searchPersonellSubset.includes(person)) {
                        this.searchPersonellSubset.push(person);
                    }
                }
                if (this.searchPersonellSubset.length === 19) {
                    break;
                }
            }
        } else {
            const navn = value.split(' ');
            const fornavn = navn[0].toLowerCase();
            const etternavn = navn.slice(1, navn.length);

            for (let i = 0; i < this.searchPersonell.length; i++) {
                const person = this.searchPersonell[i];

                if (person.fornavn.toLowerCase().startsWith(fornavn)) {
                    for (let j = 0; j < etternavn.length; j++) {
                        if (getFullName(person).toLowerCase().includes(etternavn[j].toLowerCase())) {
                            if (!this.searchPersonellSubset.includes(person)) {
                                this.searchPersonellSubset.push(person);
                            }
                        }
                    }
                }
                if (this.searchPersonellSubset.length === 19) {
                    break;
                }
            }
        }
        setTimeout(handler => {
            if (this.fetchThumbsTimer.ms > Constants.thumbTimerBuffer) {
                this.fetchThumbs = true;
            }
            this.fetchProfileThumb(0);
        }, Constants.thumbTimerDelay);
    }

    setDatePickerStart() {
        const year = new Date(Date.now()).getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
        this.startDate2 = new Date(year - 20, 0, 1);
    }

    fetchProfileThumb(startIndex: number) {
        if (this.fetchThumbs) {
            console.log('FETCHED!');
            for (let i = startIndex; i < this.searchPersonellSubset.length; i++) {
                const k = i;
                this.searchPersonellSubset[i].personal_bilde = '';
                this.ps.getProfileImg(this.searchPersonellSubset[k], true)
                    .then(response => {
                        const obj = response.json();
                        if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                            this.searchPersonellSubset[k].personal_bilde = 'data:image/jpg;base64,' + obj.base64;
                        } else if (obj.filetype === 'png') {
                            this.searchPersonellSubset[k].personal_bilde = 'data:image/PNG;base64,' + obj.base64;
                        }
                    })
                    .catch(error => {
                    });
            }
        } else {
            console.log('NOPE!');
        }
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
