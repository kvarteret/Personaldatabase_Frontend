import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { GrupperService } from '../../../services/grupper.service';
import { PersonalService } from '../../../services/personal.service';
import { ScreenService } from '../../../services/screen.service';
import { KursService } from '../../../services/kurs.service';
import { timer } from '../../../services/stopwatch';
import { Observable } from 'rxjs/Observable';
import { Personal, getFullName } from '../../../models/personal';
import { Gruppe } from '../../../models/grupper';
import { Kurs } from '../../../models/kurs';
import { AvansertSok } from '../../../models/avansert_sok';
import { HistorieKurs } from '../../../models/historie_kurs';

import { DeletePersonalDialogComponent } from './../../../dialogs/delete-personal/delete-personal.component';
import { Constants } from 'app/constants';

@Component({
    selector: 'app-add-kurshistorikk',
    templateUrl: './add-kurshistorikk.component.html',
    styleUrls: ['./add-kurshistorikk.component.scss']
})
export class AddKurshistorikkComponent implements OnInit {
    hasSearched = false;
    advancedOptions = true;
    personell: Personal[] = null;
    sok: AvansertSok = new AvansertSok();
    grupper: Gruppe[];
    selectedKurs: Kurs;
    kurs: Kurs[];
    searchPersonell: Personal[] = [];
    searchPersonellSubset: Personal[] = [];
    disableButton = false;
    filter = false;
    selectedSemester: string;
    startDate = new Date(1980, 0, 1);
    startDate2 = new Date(1995, 0, 1);
    currentSemester: number;
    yearList: number[];
    selectedYear: number;
    semesterList: string[] = ['Vår', 'Høst'];
    smallScreen: boolean;
    fetchThumbs = true;
    fetchThumbsTimer = timer();

    constructor(
        private location: Location,
        private router: Router,
        private ps: PersonalService,
        private ks: KursService,
        private gs: GrupperService,
        private ss: ScreenService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }


    ngOnInit() {
        this.ks.CheckForSelectedKurs();
        this.ks.selectedKurs.subscribe(result => {
            this.selectedKurs = result;
        });

        this.ps.personell.subscribe(result => {
            this.personell = result;
        });

        this.gs.getAllGrupper();
        this.gs.grupper.subscribe(response => {
            this.grupper = response;
        });

        this.ps.searchPersonell = null;
        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                this.yearList = [];
                this.buildYearList();
                this.setDatePickerVariables();
            });

        this.ks.getAllKurs();
        this.ks.kurs.subscribe(response => {
            this.kurs = response;
        });
        this.ss.smallScreen.subscribe( response => {
            this.smallScreen = response;
        });
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = false;
        this.disableButton = false;
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
            const decoded = searchPersonell.json();
            this.searchPersonell = decoded;
            if (this.searchPersonell != null) {
                this.searchPersonellSubset = this.searchPersonell.slice(0, 20);
                this.fetchProfileThumb(0);
            }
            this.hasSearched = true;
            this.advancedOptions = false;
            console.log('IT HAS HAPPENED');
        })
            .catch(error => {
                console.log(error);
            });
    }

    next20() {
        this.searchPersonellSubset = this.searchPersonellSubset.concat(
            this.searchPersonell.slice(this.searchPersonellSubset.length, this.searchPersonellSubset.length + 20));
        if (this.searchPersonellSubset.length === this.searchPersonell.length) {
            this.disableButton = true;
        }
        this.fetchProfileThumb(this.searchPersonellSubset.length - 20);
    }

    insertKursHistorikk(personal: Personal) {
        if ((this.selectedYear || this.selectedSemester) === undefined) {
            this.snackBar.open('Du har ikke spesifisert år eller semester du ønsker å legge historikk til for.', null, {
                duration: 2000
            });
            return;
        }

        const historie: HistorieKurs = new HistorieKurs();
        historie.id_kurs = this.selectedKurs.id;
        historie.id_personal = personal.id;

        let semesterNumber: number;
        if (this.selectedSemester === 'Vår') {
            semesterNumber = 1;
        } else if (this.selectedSemester === 'Høst') {
            semesterNumber = 2;
        }
        historie.gjennomfort_dato = Number.parseInt(this.selectedYear.toString() + semesterNumber.toString());
        this.ks.insertKursHistorie(historie)
            .then(response => {

                if (response === true) {
                    this.showSuccessDialog();
                    for (let i = 0; i < this.searchPersonellSubset.length; i++) {
                        if (this.searchPersonellSubset[i].id === personal.id) {
                            this.searchPersonellSubset.splice(i, 1);
                        }
                    }
                } else if (response === false) {
                    this.showFailDialog();
                }
            });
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

    buildYearList() {
        const currentYear: number = Number.parseInt(this.currentSemester.toString().slice(0, 4));
        for (let i = currentYear; i >= 1990; i--) {
            this.yearList.push(i);
        }
    }

    showSuccessDialog() {
        this.snackBar.open('Historikken ble lagt til.', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Historikken ble ikke lagt til. Er personen allerede registrert dette semesteret?', null, {
            duration: 2000
        });
    }

    setDatePickerVariables() {
        const today: Date = new Date(Date.now());
        const year = today.getFullYear();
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
