import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';
import { PersonalService } from './../../../services/personal.service';
import { HistorieService } from './../../../services/historie.service';
import { KursService } from './../../../services/kurs.service';
import { VervService } from './../../../services/verv.service';
import { Verv } from './../../../models/verv';
import { Kurs } from './../../../models/kurs';
import { Historie } from './../../../models/historie';
import { Historie_List_Item_Gruppe } from './../../../models/historie_list_item_gruppe';

@Component({
    selector: 'gruppe-view',
    templateUrl: './gruppe-view.component.html',
    styleUrls: ['./gruppe-view.component.scss']
})

export class GruppeViewComponent implements OnInit {
    gruppe: Grupper;
    activegroup: boolean = false;
    gruppeHistorikk: Historie_List_Item_Gruppe[];
    currentSemesterHistorikk: Historie_List_Item_Gruppe[] = [];
    secondSemesterHistorikk: Historie_List_Item_Gruppe[] = [];
    thirdSemesterHistorikk: Historie_List_Item_Gruppe[] = [];
    currentSemester: string;
    secondSemester: string;
    thirdSemester: string;
    limitedCurrent: Historie_List_Item_Gruppe[] = [];
    limitedSecond: Historie_List_Item_Gruppe[] = [];
    limitedThird: Historie_List_Item_Gruppe[] = [];
    limitCurrent: boolean;
    limitSecond: boolean;
    limitThird: boolean;
    expandedCurrent: boolean = false;
    expandedSecond: boolean = false;
    expandedThird: boolean = false;
    showEverything: boolean = false;

    vervListe: Verv[];
    displayVervListe;

    kurs: Kurs[] = [];
    selectedKurs: Kurs = null;


    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        private ks: KursService
    ) { }

    ngOnInit() {
        this.gs.getCurrentSemester()
            .then(response => {
                let semester = response.json();
                this.stringifySemester(semester);
            })

        this.gs.selectedGruppe.subscribe(result => {
            this.gruppe = result;
            this.gs.getGruppeHistorie(this.gruppe)
                .then(response => {
                    this.gruppeHistorikk = response.json();
                    this.calculatePreviousSemesters();
                    this.sortBySemester();
                    this.limitDisplay();
                })

            this.vs.getAllVervForGruppe(this.gruppe.id);
            this.vs.verv.subscribe(result => {
                this.vervListe = result;
            })

            this.gs.getAssociatedKurs(this.gruppe.id).then(response => {
                this.kurs = response.json();
                console.log(this.kurs);
            })


            if (this.gruppe.aktiv) {
                this.activegroup = true;
            }
        });
        this.expandedThird = false;
    }

    stringifySemester(semester: number) {
        let year = semester.toString().slice(0, 4);
        let sem = semester.toString().slice(4, 5);
        let semString;
        if (sem == "1") { semString = "Vår"; }
        if (sem == "2") { semString = "Høst"; }

        this.currentSemester = year + ' ' + semString;
    }

    newGruppe() {
        this.gs.newGruppe(this.gruppe);
    }

    back() {
        this.router.navigate(['frame/groups']);
    }

    addGruppeHistorikk() {
        this.gs.selectGruppe(this.gruppe);
        this.router.navigate(['frame/add-gruppehistorikk'])
    }

    transferToSemester() {
        this.gs.selectGruppe(this.gruppe);
        sessionStorage.setItem("transferHistorikk", JSON.stringify(this.secondSemesterHistorikk));
        this.router.navigate(['frame/semester-transfer']);
    }

    calculatePreviousSemesters() {
        let year = Number.parseInt(this.currentSemester.slice(0, 4));
        let semester = this.currentSemester.slice(5, this.currentSemester.length);

        let secondYear;
        let secondSemester;
        let thirdYear;
        let thirdSemester;

        if (semester == "Vår") {
            secondYear = year - 1;
            secondSemester = "Høst";
            thirdYear = year - 1;
            thirdSemester = "Vår";
        } else {
            secondYear = year;
            secondSemester = "Vår";
            thirdYear = year - 1;
            thirdSemester = "Høst";
        }

        this.secondSemester = secondYear + " " + secondSemester;
        this.thirdSemester = thirdYear + " " + thirdSemester;
    }

    sortBySemester() {
        this.gruppeHistorikk.forEach(historie => {
            if (historie.semester == this.currentSemester) { this.currentSemesterHistorikk.push(historie); }
            else if (historie.semester == this.secondSemester) { this.secondSemesterHistorikk.push(historie); }
            else if (historie.semester == this.thirdSemester) { this.thirdSemesterHistorikk.push(historie); }
        });
    }

    limitDisplay() {
        if (this.currentSemesterHistorikk.length > 10) {
            this.limitedCurrent = this.currentSemesterHistorikk.slice(0, 10);
            this.limitCurrent = true;
            this.expandedCurrent = false;
        } else { this.limitedCurrent = this.currentSemesterHistorikk; }
        if (this.secondSemesterHistorikk.length > 10) {
            this.limitedSecond = this.secondSemesterHistorikk.slice(0, 10);
            this.limitSecond = true;
            this.expandedSecond = false;
        } else { this.limitedSecond = this.secondSemesterHistorikk; }
        if (this.thirdSemesterHistorikk.length > 10) {
            this.limitedThird = this.thirdSemesterHistorikk.slice(0, 10);
            this.limitThird = true;
            this.expandedThird = false;
        } else { this.limitedThird = this.thirdSemesterHistorikk; }
    }

    showAll(semester: number) {
        if (semester == 1) { this.limitedCurrent = this.currentSemesterHistorikk; this.limitCurrent = false; this.expandedCurrent = true; }
        else if (semester == 2) { this.limitedSecond = this.secondSemesterHistorikk; this.limitSecond = false; this.expandedSecond = true; }
        else if (semester == 3) { this.limitedThird = this.thirdSemesterHistorikk; this.limitThird = false; this.expandedThird = true; }
    }

    showTen(semester: number) {
        if (semester == 1) { this.limitedCurrent = this.currentSemesterHistorikk.slice(0, 10); this.limitCurrent = true; this.expandedCurrent = false; }
        else if (semester == 2) { this.limitedSecond = this.secondSemesterHistorikk.slice(0, 10); this.limitSecond = true; this.expandedSecond = false; }
        else if (semester == 3) { this.limitedThird = this.thirdSemesterHistorikk.slice(0, 10); this.limitThird = true; this.expandedThird = false; }
    }

    showAllHistory() {
        this.showEverything = !this.showEverything;
    }

    editHistorie(historie: Historie_List_Item_Gruppe) {
        sessionStorage.setItem("selectedHistorie", JSON.stringify(historie));
        this.router.navigate(['frame/edit-gruppe-historikk']);
    }

    removeHistorie(historie: Historie_List_Item_Gruppe, semester: number) {
        this.hs.deleteHistorie(historie.id)
            .then(response => {
                if (response) {
                    this.showSuccessDialog();
                    if (semester == 1) { this.limitedCurrent.splice(this.limitedCurrent.indexOf(historie), 1); }
                    else if (semester == 2) { this.limitedSecond.splice(this.limitedSecond.indexOf(historie), 1); }
                    else if (semester == 3) { this.limitedThird.splice(this.limitedThird.indexOf(historie), 1); }
                    this.gruppeHistorikk.splice(this.gruppeHistorikk.indexOf(historie), 1);
                }
                else { this.showFailDialog(); }
            })
    }

    showSuccessDialog() {
        this.snackBar.open('Historikken ble fjernet', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Historikken ble ikke fjernet', null, {
            duration: 2000
        });
    }

    editGruppeInfo() {
        this.gs.selectGruppe(this.gruppe);
        this.router.navigate(['frame/edit-gruppe-info']);
    }

    editGruppeVerv(verv: Verv) {
        if (verv.editable == undefined || verv.editable == false) { verv.editable = true }
        else { verv.editable = false; }
    }

    submit(verv: Verv) {
        this.vs.updateVerv(verv)
            .then(result => {
                verv.editable = false;
                console.log(result);
                if (result == true) { this.showVervUpdatedDialog(); }
                else { this.showVervNotUpdatedDialog(); }
            })
    }

    newVerv() {
        this.router.navigate(['/frame/new-verv']);
    }

    deleteGruppeVerv(verv: Verv) {
        this.vs.deleteVerv(verv)
            .then(response => {
                this.snackBar.open('Vervet ble slettet', null, {
                });
            });
    }

    showVervUpdatedDialog() {
        this.snackBar.open('Vervet ble oppdatert', null, {
            duration: 2000
        });
    }

    showVervNotUpdatedDialog() {
        this.snackBar.open('Vervet ble ikke oppdatert', null, {
            duration: 2000
        });
    }

    visitKurs(kurs: Kurs) {
        this.ks.selectKurs(kurs);
        this.router.navigate(['frame/edit-course']);
    }

}
