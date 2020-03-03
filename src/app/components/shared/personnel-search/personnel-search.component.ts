import { Component, EventEmitter, OnInit, Input, Output } from '@angular/core';
import { MatDialog, MatDatepicker, DateAdapter } from '@angular/material';
import { Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';

import { PersonalService } from './../../../services/personal.service';
import { GrupperService } from './../../../services/grupper.service';
import { AccountService } from './../../../services/account.service';
import { KursService } from '../../../services/kurs.service';
import { SnackBarService } from '../../../services/snackbar.service';
import { timer } from '../../../services/stopwatch';
import { ScreenService } from '../../../services/screen.service';
import { Personal, getFullName, PersonalHistorikkItem } from '../../../models/personal';
import { Gruppe } from '../../../models/grupper';
import { Kurs } from '../../../models/kurs';
import { AvansertSok } from '../../../models/avansert_sok';
import { DeleteDialogComponent } from '../../../dialogs/delete-dialog/delete-dialog.component';
import { SessionConstants, RouteConstants, Constants } from 'app/constants';
import { Historie } from 'app/models/historie';
import { Verv } from 'app/models/verv';
import { VervService } from 'app/services/verv.service';
import { HistorieKurs } from 'app/models/historie_kurs';
import { HistorieService } from 'app/services/historie.service';

@Component({
    moduleId: module.id,
    selector: 'app-personnel-search',
    templateUrl: './personnel-search.component.html',
    styleUrls: ['./personnel-search.component.scss']
})
export class PersonnelSearchComponent implements OnInit {
    @Input() sessionKey: string;
    @Output() hasSearchedChange = new EventEmitter<boolean>();
    @Output() selectedPersonalChange =  new EventEmitter<Personal>();

    searchPersonnelKey: string;
    advancedSearchKey: string;

    shouldShowGroupLayout = false;
    shouldShowCourseLayout = false;
    shouldShowRemoveButton = false;
    shouldShowSelectedCheck = false;

    vervListe: Verv[];
    selectedGroup: Gruppe;
    selectedKurs: Kurs;
    historieGruppeListe: Historie[] = [];
    historieKursListe: HistorieKurs[] = [];
    selectedSemester: string;
    currentSemester: number;
    yearList: number[];
    selectedYear: number;
    semesterList: string[] = ['Vår', 'Høst'];

    searching = false;
    hasSearched = false;
    advancedOptions = true;
    personell: Personal[] = [];
    sok: AvansertSok = new AvansertSok();
    grupper: Gruppe[];
    smallScreen: boolean;
    kurs: Kurs[];
    searchPersonnel: Personal[] = [];
    searchPersonnelSubset: Personal[] = [];
    selectedPersonnelList: Personal[] = [];
    personalHistorikkList: PersonalHistorikkItem[] = [];
    disableButton = false;
    filter = false;
    startDate: Date;
    startDate2: Date;
    isTilskuer: boolean;
    fetchThumbs = true;
    fetchThumbsTimer = timer();

    constructor(
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private as: AccountService,
        private ks: KursService,
        private vs: VervService,
        private ss: ScreenService,
        private snackBar: SnackBarService,
        private dialog: MatDialog,
        private dateAdapter: DateAdapter<Date>
    ) {
        this.dateAdapter.setLocale('nb-NO');
    }

    ngOnInit() {
        this.advancedSearchKey = this.sessionKey;

        switch (this.sessionKey) {
            case SessionConstants.AdvancedSearchP:
                this.searchPersonnelKey = SessionConstants.SearchPersonnelP;
                this.shouldShowRemoveButton = true;
                break;
            case SessionConstants.AdvancedSearchG:
                this.searchPersonnelKey = SessionConstants.SearchPersonnelG;
                this.shouldShowGroupLayout = true;
                this.shouldShowSelectedCheck = true;
                this.gs.checkForSelectedGruppe();
                this.gs.selectedGruppe.subscribe(group => {
                    this.selectedGroup = group;

                    this.vs.getAllVervForGruppe(this.selectedGroup.id);
                    this.vs.verv.subscribe(verv => {
                        this.vervListe = verv;
                    });
                });
                break;
            case SessionConstants.AdvancedSearchC:
                this.searchPersonnelKey = SessionConstants.SearchPersonnelC;
                this.shouldShowCourseLayout = true;
                this.shouldShowSelectedCheck = true;

                this.ks.checkForSelectedKurs();
                this.ks.selectedKurs.subscribe(result => {
                    this.selectedKurs = result;
                });
                break;
        }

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

        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                this.yearList = [];
                this.buildYearList();
                this.setDatePickerStart();
            });

        this.isTilskuer = this.as.isTilskuer();

        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });

        this.ps.searchPersonell = null;
        this.setExistingSearch();
    }

    setExistingSearch() {
        const existingSearchPersonnel = sessionStorage.getItem(this.searchPersonnelKey);
        if (existingSearchPersonnel) {
            const existingAdvancedSearch = sessionStorage.getItem(this.advancedSearchKey);
            if (existingAdvancedSearch) {
                this.sok = JSON.parse(existingAdvancedSearch);
            }
            this.processSearchResults(JSON.parse(existingSearchPersonnel));
        } else {
            this.search();
        }
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.searching = true;
        this.hasSearched = false;
        this.hasSearchedChange.emit(false);
        this.filter = false;
        this.sok.sessionKey = this.sessionKey;
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
            const decoded = searchPersonell.json();
            this.processSearchResults(decoded);
        }).catch(error => {
            console.log(error);
        });
    }

    processSearchResults(searchPersonnel: Personal[]) {
        this.searchPersonnel = searchPersonnel;
        if (this.searchPersonnel != null) {
            this.searchPersonnelSubset = this.searchPersonnel.slice(0, 20);
            this.fetchProfileThumb(0);
        }
        this.searching = false;
        this.hasSearched = true;
        this.hasSearchedChange.emit(true);
        this.advancedOptions = false;
    }

    resetSearch() {
        this.sok = new AvansertSok();
        this.hasSearched = false;
        this.hasSearchedChange.emit(false);
        this.hasSearchedChange.asObservable();
        this.filter = false;
        this.advancedOptions = true;
        sessionStorage.removeItem(this.advancedSearchKey);
        sessionStorage.removeItem(this.searchPersonnelKey);
    }

    next20() {
        this.searchPersonnelSubset = this.searchPersonnelSubset.concat(
            this.searchPersonnel.slice(this.searchPersonnelSubset.length, this.searchPersonnelSubset.length + 20));
        if (this.searchPersonnelSubset.length === this.searchPersonnel.length) {
            this.disableButton = true;
        }
        this.fetchProfileThumb(this.searchPersonnelSubset.length - 20);
    }

    filterNames(value: string) {
        this.fetchThumbs = false;
        this.fetchThumbsTimer = timer();
        this.searchPersonnelSubset = [];
        if (value === '') {
            this.filter = false;
            this.searchPersonnelSubset = this.searchPersonnel.slice(0, 20);
            return;
        } else {
            this.filter = true;
        }
        value = value.trim().toLowerCase();

        if (!value.includes(' ')) {
            for (let i = 0; i < this.searchPersonnel.length; i++) {
                const person = this.searchPersonnel[i];
                if (person.fornavn.toLowerCase().startsWith(value) || person.etternavn.toLowerCase().startsWith(value)) {
                    if (!this.searchPersonnelSubset.includes(person)) {
                        this.searchPersonnelSubset.push(person);
                    }
                }
                if (this.searchPersonnelSubset.length === 19) {
                    break;
                }
            }
        } else {
            const navn = value.split(' ');
            const fornavn = navn[0].toLowerCase();
            const etternavn = navn.slice(1, navn.length);

            for (let i = 0; i < this.searchPersonnel.length; i++) {
                const person = this.searchPersonnel[i];

                if (person.fornavn.toLowerCase().startsWith(fornavn)) {
                    for (let j = 0; j < etternavn.length; j++) {
                        if (getFullName(person).toLowerCase().includes(etternavn[j].toLowerCase())) {
                            if (!this.searchPersonnelSubset.includes(person)) {
                                this.searchPersonnelSubset.push(person);
                            }
                        }
                    }
                }
                if (this.searchPersonnelSubset.length === 19) {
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

    setDatePickerStart() {
        const year = new Date(Date.now()).getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
        this.startDate2 = new Date(year - 20, 0, 1);
    }

    fetchProfileThumb(startIndex: number) {
        if (this.fetchThumbs) {
            console.log('FETCHED!');
            for (let i = startIndex; i < this.searchPersonnelSubset.length; i++) {
                const k = i;
                this.searchPersonnelSubset[i].personal_bilde = '';
                this.ps.getProfileImg(this.searchPersonnelSubset[k], true)
                    .then(response => {
                        const obj = response.json();
                         this.searchPersonnelSubset[k].personal_bilde =  `data:image/${(obj.filetype)};base64,${obj.base64}`
                         if(obj.filetype === 'azure') {
                           this.searchPersonnelSubset[k].personal_bilde = obj.url;
                         }
                        // if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                        //     this.searchPersonnelSubset[k].personal_bilde = 'data:image/jpg;base64,' + obj.base64;
                        // } else if (obj.filetype === 'png') {
                        //     this.searchPersonnelSubset[k].personal_bilde = 'data:image/PNG;base64,' + obj.base64;
                        // }
                    })
                    .catch(error => {
                    });
            }
        } else {
            console.log('NOPE!');
        }
    }

    editPersonal(personal: Personal): void {
        this.ps.getPersonal(personal.id)
            .then(result => {
                sessionStorage.removeItem(SessionConstants.TabEditPersonnel);
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
            });
    }

    onPersonClicked(personal: Personal) {
        if (this.sessionKey === SessionConstants.AdvancedSearchP) {
            this.editPersonal(personal);
        } else {
            this.includePersonal(personal);
        }
    }

    onPersonRemoved(personal: Personal) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: personal.fornavn + ' ' + personal.etternavn
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deletePerson(personal); };
        });
    }

    private deletePerson(personal: Personal) {
        this.ps.removePersonal(personal).then(() => {
            this.search();
        });
    }

    includePersonal(personal: Personal) {
        if (!this.selectedPersonnelList.includes(personal)) {
            this.selectedPersonnelList.push(personal);
            this.addToPersonalHistorikk(personal);
        } else {
            this.selectedPersonnelList.splice(this.selectedPersonnelList.indexOf(personal), 1);
            this.removeFromPersonalHistorikk(personal);
        }
    }

    personIsIncluded(personal: Personal) {
        return this.selectedPersonnelList.find(x => x.id === personal.id) !== undefined;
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

    addGruppeHistorier() {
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
                this.historieGruppeListe.push(historie);
            }

            if (this.historieGruppeListe.length > 0) {
                this.hs.insertHistorier(this.historieGruppeListe);
            } else {
                this.snackBar.showCustomFeedback('Det er ikke lagt til ny historikk.');
            }
        } else {
            this.snackBar.showCustomFeedback('Husk å spesifisere hvilket år og semester du vil legge til historikk for.', 5000);
        }
    }

    addKursHistorier() {
        if (this.selectedYear !== (null || undefined && this.selectedSemester !== (null || undefined))) {
            let semesterNumber: number;
            if (this.selectedSemester === 'Vår') { semesterNumber = 1; } else if (this.selectedSemester === 'Høst') { semesterNumber = 2; }
            for (let i = 0; i < this.personalHistorikkList.length; i++) {
                const historieKurs = new HistorieKurs();
                const item = this.personalHistorikkList[i];
                historieKurs.id_personal = item.id_personal;
                historieKurs.id_kurs = this.selectedKurs.id;
                historieKurs.gjennomfort_dato = Number.parseInt(this.selectedYear.toString() + semesterNumber.toString());
                this.historieKursListe.push(historieKurs);
            }

            if (this.historieKursListe.length > 0) {
                this.ks.insertHistorier(this.historieKursListe);
            } else {
                this.snackBar.showCustomFeedback('Det er ikke valgt ny historikk.');
            }
        } else {
            this.snackBar.showCustomFeedback('Husk å spesifisere hvilket år og semester du vil legge til historikk for.', 5000);
        }
    }

    buildYearList() {
        const currentYear: number = Number.parseInt(this.currentSemester.toString().slice(0, 4));
        for (let i = currentYear; i >= 1990; i--) {
            this.yearList.push(i);
        }
    }
}
