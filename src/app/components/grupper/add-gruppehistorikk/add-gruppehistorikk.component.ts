import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';

import { PersonalService } from './../../../services/personal.service';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { Observable } from 'rxjs/Observable';
import { Personal } from './../../../models/personal';
import { Grupper } from './../../../models/grupper';
import { Kurs } from './../../../models/kurs';
import { Avansert_sok } from './../../../models/avansert_sok';
import { Historie } from './../../../models/historie';
import { Verv } from './../../../models/verv';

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
    searchPersonell: Personal[] = null;
    searchPersonellSubset: Personal[] = null;
    selectedPersonellList: Personal[] = null;
    disableButton: boolean = false; 
    historier: Historie[];
    historie: Historie;
    vervListe: Verv[] = [];
    semester: number[] = [20151,20152,20161,20162,20171,20172];

/*
export class Historie{
    id: number;
    id_personal: number;
    id_gruppe: number;
    id_verv: number;
    semester: number;
    signert_kontrakt: boolean;
    opprettet: Date; 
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
        // When kursService: private ks: KursService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }


    ngOnInit() {
        this.ps.personell.subscribe(result => {
            this.personell = result;
        });

        this.gs.getAllGrupper();
        this.gs.selectedGruppe.subscribe(result => {
            this.selectedGroup = result;
        });
        this.ps.searchPersonell = null;
        this.selectedPersonellList = [];

        this.historie = null;
        this.historier = [];

        let verv: Verv = new Verv();
        verv.id = 1;
        verv.id_gruppe = this.selectedGroup.id;
        verv.verv = "Driftsleder";
        
        let verv2: Verv = new Verv();
        verv2.id = 2;
        verv2.id_gruppe = this.selectedGroup.id;
        verv2.verv = "Kjøkkensjef";

        this.vervListe = [verv, verv2];

        let historie: Historie = new Historie();
        historie.signert_kontrakt = false;
        this.historie = historie;
        
        console.log(this.vervListe);

        /*
        this.ks.getAllKurs();
        this.ks.kurs.subscribe(result => {
            this.kurs = result;
        });
        */
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = false;
        console.log(this.sok);
        console.log(this.sok.inkluderNaavaerendeGrupper.ids);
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
        this.router.navigate(['/frame/edit-group']);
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
    }

    doOperation(){
      // Gjør Service-operasjon på personellet.
      console.log(this.selectedPersonellList);
    }
}