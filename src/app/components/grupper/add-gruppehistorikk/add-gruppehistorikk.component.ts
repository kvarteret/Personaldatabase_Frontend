import { Component, OnInit } from '@angular/core';
import { DateAdapter } from '@angular/material';
import { Location } from '@angular/common';

import { PersonalService } from '../../../services/personal.service';
import { GrupperService } from '../../../services/grupper.service';
import { HistorieService } from '../../../services/historie.service';
import { VervService } from '../../../services/verv.service';
import { KursService } from '../../../services/kurs.service';
import { ScreenService } from '../../../services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { timer } from '../../../services/stopwatch';
import { Personal, getFullName } from '../../../models/personal';
import { Gruppe } from '../../../models/grupper';
import { Kurs } from '../../../models/kurs';
import { AvansertSok } from '../../../models/avansert_sok';
import { Historie } from '../../../models/historie';
import { Verv } from '../../../models/verv';
import { PersonalHistorikkItem } from '../../../models/personal_historikk_item';

import { Constants, EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    selector: 'app-add-gruppehistorikk',
    templateUrl: './add-gruppehistorikk.component.html',
    styleUrls: ['./add-gruppehistorikk.component.scss']
})
export class AddGruppehistorikkComponent implements OnInit {
    searching = false;
    hasSearched = false;
    advancedOptions = true;
    personell: Personal[] = [];
    sok: AvansertSok = new AvansertSok();
    selectedGroup: Gruppe;
    kurs: Kurs[];
    searchPersonell: Personal[] = [];
    searchPersonellSubset: Personal[] = [];
    selectedPersonellList: Personal[] = [];
    personalHistorikkList: PersonalHistorikkItem[] = [];
    disableButton = false;
    filter = false;
    historieListe: Historie[] = [];
    vervListe: Verv[] = [];
    grupper: Gruppe[] = [];
    selectedSemester: string;
    startDate = new Date(1980, 0, 1);
    startDate2 = new Date(1995, 0, 1);
    currentSemester: number;
    yearList: number[];
    selectedYear: number;
    semesterList: string[] = ['Vår', 'Høst'];
    fetchThumbs = true;
    fetchThumbsTimer = timer();
    smallScreen: boolean;

    constructor(
        private location: Location,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        private ks: KursService,
        private ss: ScreenService,
        private snackBar: SnackBarService,
        private dateAdapter: DateAdapter<Date>
    ) {
        this.dateAdapter.setLocale('nb-NO');
    }

    ngOnInit() {
        // Check if there is a selected entity in the session storage
        this.ps.personell.subscribe(result => {
            this.personell = result;
        });

        this.gs.selectedGruppe.subscribe(result => {
            this.selectedGroup = result;
        });

        this.gs.grupper.subscribe(result => {
            this.grupper = result;
        });

        this.vs.getAllVervForGruppe(this.selectedGroup.id);
        this.vs.verv.subscribe(result => {
            this.vervListe = result;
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
        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
        this.setExistingSearch();
    }

    setExistingSearch() {
        const existingSearch = sessionStorage.getItem(SessionConstants.AdvancedSearchG);
        if (existingSearch != null) {
            this.sok = JSON.parse(existingSearch);
            const searchPersonnel = JSON.parse(sessionStorage.getItem(SessionConstants.SearchPersonnelG));
            this.processSearchResults(searchPersonnel);
        }
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.searching = true;
        this.hasSearched = false;
        this.disableButton = false;
        this.sok.sessionKey = SessionConstants.AdvancedSearchG;
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
            const decoded = searchPersonell.json();
            this.searchPersonell = decoded;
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
        sessionStorage.removeItem(SessionConstants.AdvancedSearchG);
        sessionStorage.removeItem(SessionConstants.SearchPersonnelG);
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
            this.selectedPersonellList.push(personal);
            this.addToPersonalHistorikk(personal);
        } else {
            this.selectedPersonellList.splice(this.selectedPersonellList.indexOf(personal), 1);
            this.removeFromPersonalHistorikk(personal);
        }
    }

    personIsIncluded(personal: Personal) {
        return this.selectedPersonellList.find(x => x.id === personal.id) !== undefined;
    }

    addToPersonalHistorikk(personal: Personal) {
        const item = new PersonalHistorikkItem();
        item.id_personal = personal.id;
        item.personnavn = personal.fornavn + ' ' + personal.etternavn;
        item.signert_kontrakt = false;
        this.personalHistorikkList.push(item);
    }

    removeFromPersonalHistorikk(personal: Personal) {
        const index = this.personalHistorikkList.findIndex(x => x.id_personal === personal.id);
        this.personalHistorikkList.splice(index, 1);
    }

    addHistorier() {
        if (this.selectedYear !== (null || undefined && this.selectedSemester !== (null || undefined))) {
            let semesterNumber: number;
            if (this.selectedSemester === 'Vår') { semesterNumber = 1; } else if (this.selectedSemester === 'Høst') { semesterNumber = 2; }
            for (let i = 0; i < this.personalHistorikkList.length; i++) {
                const historie = new Historie();
                const item = this.personalHistorikkList[i];
                historie.id_gruppe = this.selectedGroup.id;
                historie.id_personal = item.id_personal;
                historie.id_verv = item.id_verv;
                historie.semester = Number.parseInt(this.selectedYear.toString() + semesterNumber.toString());
                historie.signert_kontrakt = item.signert_kontrakt;
                this.historieListe.push(historie);
            }

            if (this.historieListe.length > 0) {
                this.hs.insertHistorier(this.historieListe).then(success => {
                    if (success) {
                        this.snackBar.showAddSuccessFeedback(EntityNameConstants.History);
                        this.back();
                    } else {
                        this.snackBar.showAddFailureFeedback(EntityNameConstants.History);
                    }
                });
            } else {
                this.snackBar.showCustomFeedback('Det er ikke lagt til ny historikk.');
            }
        } else {
            this.snackBar.showCustomFeedback('Husk å spesifisere hvilket år og semester du vil legge til historikk for.', 5000);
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

    buildYearList() {
        const currentYear: number = Number.parseInt(this.currentSemester.toString().slice(0, 4));
        for (let i = currentYear; i >= 1990; i--) {
            this.yearList.push(i);
        }
    }

    setDatePickerVariables() {
        const today: Date = new Date(Date.now());
        const year = today.getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
        this.startDate2 = new Date(year - 20, 0, 1);
    }

    fetchProfileThumb(startIndex: number) {
        if (this.fetchThumbs) {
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
        }
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
