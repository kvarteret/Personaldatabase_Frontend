import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';

import { PersonalService } from './../../services/personal.service';
import { GrupperService } from './../../services/grupper.service';
import { AccountService } from './../../services/account.service';
import { KursService } from '../../services/kurs.service';
import { Observable } from 'rxjs/Observable';
import { ScreenService } from './../../services/screen.service';
import { Personal, getFullName } from './../../models/personal';
import { Gruppe } from './../../models/grupper';
import { Kurs } from './../../models/kurs';
import { AvansertSok } from './../../models/avansert_sok';

import { DeletePersonalDialogComponent } from './../../dialogs/delete-personal/delete-personal.component';

@Component({
    selector: 'app-personell',
    templateUrl: './personell.component.html',
    styleUrls: ['./personell.component.scss']
})
export class PersonellComponent implements OnInit {
    hasSearched = false;
    advancedOptions = true;
    personell: Personal[] = null;
    sok: AvansertSok = new AvansertSok();
    grupper: Gruppe[];
    smallScreen: boolean;
    kurs: Kurs[];
    searchPersonell: Personal[] = null;
    searchPersonellSubset: Personal[] = null;
    selectedPersonellList: Personal[] = null;
    disableButton = false;
    filter = false;
    startDate = new Date(1980, 0, 1);
    startDate2 = new Date(1995, 0, 1);
    isTilskuer: boolean;

    constructor(
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private as: AccountService,
        private ks: KursService,
        private ss: ScreenService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }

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
            console.log(this.kurs);
        });

        this.ps.searchPersonell = null;
        this.selectedPersonellList = [];
        this.setDatePickerVariables();

        this.isTilskuer = this.as.isTilskuer();

        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = false;
        this.filter = false;
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
            const decoded = searchPersonell.json();
            this.searchPersonell = decoded;
            if (this.searchPersonell != null) {
                this.searchPersonellSubset = this.searchPersonell.slice(0, 20);
                this.fetchProfileThumb();
            }
            this.hasSearched = true;
            this.advancedOptions = false;
            console.log('IT HAS HAPPENED');
            console.log(this.searchPersonell);
        })
            .catch(error => {
                console.log(error);
            });
    }

    openDeletePersonalDialog(personal: Personal) {
        const dialogRef = this.dialog.open(DeletePersonalDialogComponent, {
            data: personal
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deletePerson(personal); };
        });
    }

    deletePerson(personal: Personal) {
        const result = this.ps.removePersonal(personal);
        if (result) { this.openPersonalDeletionSnackBar(personal); } else { this.openPersonalDeletionFailureSnackBar(personal); }
    }

    openPersonalDeletionSnackBar(personal: Personal) {
        console.log(personal);
        const snackBarRef = this.snackBar.open('Personalia til ' + getFullName(personal) + ' er slettet.');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);
    }

    openPersonalDeletionFailureSnackBar(personal) {
        const snackBarRef = this.snackBar.open('noe gikk gale! Prøv igjen senere');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);
    }

    editPersonal(personal) {
        console.log(personal);
        this.ps.selectPersonal(personal)
            .then(result => {
                this.router.navigate(['frame/edit-person']);
            });
    }

    newPersonal() {
        this.router.navigate(['frame/new-person']);
    }

    next20() {
        this.searchPersonellSubset = this.searchPersonellSubset.concat(
            this.searchPersonell.slice(this.searchPersonellSubset.length, this.searchPersonellSubset.length + 20));
        this.fetchProfileThumb();
        if (this.searchPersonellSubset.length === this.searchPersonell.length) {
            this.disableButton = true;
        }
    }

    includePersonal(personal: Personal) {
        if (!this.selectedPersonellList.includes(personal)) {
            this.selectedPersonellList[this.selectedPersonellList.length] = personal;
        } else {
            this.selectedPersonellList.splice(this.selectedPersonellList.indexOf(personal), 1);
        }
        console.log(this.selectedPersonellList);
    }

    filterNames(value: string) {
        if (value === '') { this.filter = false; } else { this.filter = true; }
        value = value.toLowerCase();
        if (value.split(' ').length < 2 || value.split(' ')[1] === '') {
            this.searchPersonellSubset = Object.assign([], this.searchPersonell).filter(
                personell => (personell.fornavn.toLowerCase().indexOf(value) > -1 ||
                    personell.etternavn.toLowerCase().indexOf(value) > -1));
        } else {
            const fornavn: string = value.split(' ')[0].toLowerCase();
            const etternavn: string = (value.substring(fornavn.length + 1, value.length)).toLowerCase();

            this.searchPersonellSubset = Object.assign([], this.searchPersonell).filter(
                personell => (
                    (personell.fornavn.toLowerCase().indexOf(fornavn) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(fornavn) > -1)) &&
                    (personell.fornavn.toLowerCase().indexOf(etternavn) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(etternavn) > -1)
            );
        }
    }

    setDatePickerVariables() {
        const today: Date = new Date(Date.now());
        const year = today.getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
        this.startDate2 = new Date(year - 20, 0, 1);
    }

    fetchProfileThumb() {
        for (let i = 0; i < this.searchPersonellSubset.length; i++) {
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
    }

    // NAVIGATION
    back() {
        this.router.navigate(['frame/hjem']);
    }

}
