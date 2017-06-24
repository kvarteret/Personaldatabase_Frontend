import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { GrupperService } from '../../../services/grupper.service';
import { PersonalService } from '../../../services/personal.service';
import { KursService } from '../../../services/kurs.service';
import { Observable } from 'rxjs/Observable';
import { Personal } from '../../../models/personal';
import { Grupper } from '../../../models/grupper';
import { Kurs } from '../../../models/kurs';
import { Avansert_sok } from '../../../models/avansert_sok';
import { Historie_kurs } from '../../../models/historie_kurs';

import { DeletePersonalDialog } from './../../../dialogs/delete-personal/delete-personal.component';

@Component({
    selector: 'add-kurshistorikk',
    templateUrl: './add-kurshistorikk.component.html',
    styleUrls: ['./add-kurshistorikk.component.scss']
})
export class AddKurshistorikkComponent implements OnInit {
    hasSearched: boolean = false;
    advancedOptions: boolean = true;
    personell: Personal[] = null;
    sok: Avansert_sok = new Avansert_sok();
    grupper: Grupper[];
    selectedKurs: Kurs;
    kurs: Kurs[];
    searchPersonell: Personal[] = [];
    searchPersonellSubset: Personal[] = [];
    disableButton: boolean = false;
    filter: boolean = false;
    selectedSemester: string;
    startDate = new Date(1980, 0, 1);
    startDate2 = new Date(1995, 0, 1);
    currentSemester: number;
    yearList: number[];
    selectedYear: number;
    semesterList: string[] = ["Vår", "Høst"];

    constructor(
        private router: Router,
        private ps: PersonalService,
        private ks: KursService,
        private gs: GrupperService,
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
        })

        this.ps.searchPersonell = null;
        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                this.yearList = [];
                this.buildYearList();
                this.setDatePickerVariables();
            })
        this.ks.getAllKurs();
        this.ks.kurs.subscribe(response => {
            this.kurs = response;
        }
        )
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = false;
        this.disableButton = false;
        console.log(this.sok);
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
            let decoded = searchPersonell.json();
            this.searchPersonell = decoded;
            if (this.searchPersonell != null) { 
                this.searchPersonellSubset = this.searchPersonell.slice(0, 20); 
                console.log(this.searchPersonellSubset); 
                this.fetchProfileThumb(); 
            
        }
            this.hasSearched = true;
            this.advancedOptions = false;
            console.log('IT HAS HAPPENED');
        })
            .catch(error => {
                console.log(error);
            });
    }

    back() {
        this.router.navigate(['/frame/edit-course']);
    }

    next20() {
        this.searchPersonellSubset = this.searchPersonellSubset.concat(
            this.searchPersonell.slice(this.searchPersonellSubset.length, this.searchPersonellSubset.length + 20));
        console.log(this.searchPersonellSubset);
        if (this.searchPersonellSubset.length == this.searchPersonell.length) {
            this.disableButton = true;
        }
    }

    insertKursHistorikk(personal: Personal) {
        if ((this.selectedYear || this.selectedSemester) == undefined) {
            this.snackBar.open('Du har ikke spesifisert år eller semester du ønsker å legge historikk til.', null, {
                duration: 2000
            });
            return;
        }

        let historie: Historie_kurs = new Historie_kurs();
        historie.id_kurs = this.selectedKurs.id;
        historie.id_personal = personal.id;

        let semesterNumber: number;
        if (this.selectedSemester == "Vår") { semesterNumber = 1; }
        else if (this.selectedSemester == "Høst") { semesterNumber = 2; }
        historie.gjennomfort_dato = Number.parseInt(this.selectedYear.toString() + semesterNumber.toString());
        this.ks.insertKursHistorie(historie)
            .then(response => {
            
                if (response == true) { 
                    this.showSuccessDialog(); 
                    for(var i = 0; i< this.searchPersonellSubset.length; i++ ) {
                        if(this.searchPersonellSubset[i].id == personal.id){
                            this.searchPersonellSubset.splice(i,1); 
                        }
                    }
                }
                else if (response == false) { 
                    this.showFailDialog(); 
                }
            });
    }

    filterNames(value: string) {
        if (value == "") { this.filter = false; } else { this.filter = true; }
        value = value.toLowerCase();
        if (value.split(' ').length < 2 || value.split(' ')[1] == '') {
            this.searchPersonellSubset = Object.assign([], this.searchPersonell).filter(
                personell => (personell.fornavn.toLowerCase().indexOf(value) > -1 ||
                    personell.etternavn.toLowerCase().indexOf(value) > -1));
        } else {
            let fornavn: string = value.split(' ')[0].toLowerCase();
            let etternavn: string = (value.substring(fornavn.length + 1, value.length)).toLowerCase();

            this.searchPersonellSubset = Object.assign([], this.searchPersonell).filter(
                personell => (
                    (personell.fornavn.toLowerCase().indexOf(fornavn) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(fornavn) > -1)) &&
                    (personell.fornavn.toLowerCase().indexOf(etternavn) > -1 ||
                        personell.etternavn.toLowerCase().indexOf(etternavn) > -1)
            );
        }
    }

    buildYearList() {
        let currentYear: number = Number.parseInt(this.currentSemester.toString().slice(0, 4));
        for (var i = currentYear; i >= 1990; i--) {
            this.yearList.push(i);
        }
    }

    showSuccessDialog() {
        this.snackBar.open('Historikken ble lagt til', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Historikken ble ikke lagt til. Er personen allerede registrert dette semesteret?', null, {
            duration: 2000
        });
    }

    setDatePickerVariables() {
        let today: Date = new Date(Date.now());
        let year = today.getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
        this.startDate2 = new Date(year - 20, 0, 1);
    }

        fetchProfileThumb() {
        for (var i = 0; i < this.searchPersonellSubset.length; i++) {
            let k = i;
            this.searchPersonellSubset[i].personal_bilde = '';
            this.ps.getProfileImg(this.searchPersonellSubset[k], true)
                .then(response => {
                    let obj = response.json();
                    if (obj.filetype == "jpg" || obj.filetype == "jpeg") {
                        this.searchPersonellSubset[k].personal_bilde = "data:image/jpg;base64," + obj.base64;
                    }
                    else if (obj.filetype == "png") {
                        this.searchPersonellSubset[k].personal_bilde = "data:image/PNG;base64," + obj.base64;
                    }
                })
                .catch(error => {
                });
        }
    }


}