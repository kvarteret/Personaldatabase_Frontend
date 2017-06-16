import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';

import { PersonalService } from '../../../services/personal.service';
import { GrupperService } from '../../../services/grupper.service';
import { HistorieService } from '../../../services/historie.service';
import { VervService } from '../../../services/verv.service';
import { Observable } from 'rxjs/Observable';
import { Personal } from '../../../models/personal';
import { Grupper } from '../../../models/grupper';
import { Kurs } from '../../../models/kurs';
import { Avansert_sok } from '../../../models/avansert_sok';
import { Historie } from '../../../models/historie';
import { Verv } from '../../../models/verv';
import { Personal_Historikk_Item } from '../../../models/personal_historikk_item'; 

import { DeletePersonalDialog } from './../../../dialogs/delete-personal/delete-personal.component';

@Component({
  selector: 'add-gruppehistorikk',
  templateUrl: './add-gruppehistorikk.component.html',
  styleUrls: ['./add-gruppehistorikk.component.scss']
})
export class AddGruppehistorikkComponent implements OnInit {
    hasSearched: boolean = false;
    advancedOptions: boolean = true;
    personell: Personal[] = null;
    sok: Avansert_sok = new Avansert_sok();
    selectedGroup: Grupper;
    kurs: Kurs[];
    searchPersonell: Personal[] = [];
    searchPersonellSubset: Personal[] = [];
    selectedPersonellList: Personal[] = [];
    personal_historikk_list: Personal_Historikk_Item[] = [];
    disableButton: boolean = false; 
    historieListe: Historie[] = [];
    selectedHistorie: Historie = null;
    vervListe: Verv[] = [];
    selectedSemester: number;
    selectedVerv: Verv;
    signert_kontrakt: boolean = false;
    startDate = new Date(1980, 0, 1);
    startDate2 = new Date(1995, 0, 1);

/*
export class Historie{
    id: number;
    opprettet: Date; 
    id_gruppe: number;
    semester: number;
    
    id_personal: number;
    id_verv: number;
    signert_kontrakt: boolean;
    
}

export class Verv {
    id: number;
    verv: string;
    id_gruppe: number;
    pingvinpoeng: number;
    opprettet: Date;
}
*/

    constructor(
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }


    ngOnInit() {
        this.ps.personell.subscribe(result => {
            this.personell = result;
        });

        this.gs.selectedGruppe.subscribe(result => {
            this.selectedGroup = result;
        });

        this.vs.getAllVervForGruppe(this.selectedGroup.id);
        this.vs.verv.subscribe(result => {
            this.vervListe = result;
        });        
        this.ps.searchPersonell = null;

        

        //this.selectedSemester = this.SOMESERVICE.selectedSemester;
        // I need:
        // List of vervs, semesters
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = false;
        console.log(this.sok);
        this.ps.getSearchPersonell(this.sok).then(searchPersonell => {
                let decoded = searchPersonell.json();
                this.searchPersonell = decoded;
                if(this.searchPersonell != null) {this.searchPersonellSubset = this.searchPersonell.slice(0,20);}
                this.hasSearched = true;
                this.advancedOptions = false;
                console.log('IT HAS HAPPENED');
            })
            .catch(error => {
                console.log(error);
            });
    }

    back() {
        this.router.navigate(['/frame/gruppe-view']);
    }

    next20(){
        this.searchPersonellSubset = this.searchPersonellSubset.concat(
            this.searchPersonell.slice(this.searchPersonellSubset.length, this.searchPersonellSubset.length + 20));
        console.log(this.searchPersonellSubset);
        if (this.searchPersonellSubset.length == this.searchPersonell.length){
            this.disableButton = true; 
        }
    }
    
    includePersonal(personal:Personal){
        if (!this.selectedPersonellList.includes(personal)){
            this.selectedPersonellList[this.selectedPersonellList.length] = personal;
        } else {
            this.selectedPersonellList.splice(this.selectedPersonellList.indexOf(personal),1);
        }
        console.log(this.selectedPersonellList);
        this.addToPersonalHistorikk(personal);
    }

    addToPersonalHistorikk(personal:Personal){
        let item = new Personal_Historikk_Item();
        item.personal_id = personal.id;
        item.personal_fornavn = personal.fornavn;
        item.personal_etternavn = personal.etternavn;
        this.personal_historikk_list.push(item);
        console.log(this.personal_historikk_list);
        console.log(this.vervListe);
    }

    toggleSignert(item: Personal_Historikk_Item){
        item.signert_kontrakt = !item.signert_kontrakt;
    }

    addHistorier(){
        console.log('Personal Historikk List følger');
        console.log(this.personal_historikk_list);
        this.personal_historikk_list.forEach(item => {
            let historie : Historie = new Historie();
            historie.id_gruppe = this.selectedGroup.id;
            historie.id_personal = item.personal_id;
            historie.id_verv = item.verv_id; // selectedVerv
            historie.semester = 20171; // selectedSemester
            historie.signert_kontrakt = item.signert_kontrakt;
            console.log(historie);
            this.historieListe.push(historie);
            console.log(this.historieListe);
            this.hs.insertHistorier(this.historieListe);
        });
        
      console.log(this.selectedPersonellList);
    }
}