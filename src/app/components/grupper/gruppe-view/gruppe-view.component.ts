import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';
import { PersonalService } from './../../../services/personal.service';
import { HistorieService } from './../../../services/historie.service';  
import { Personal } from './../../../models/personal';
import { Historie_List_Item_Gruppe } from './../../../models/historie_list_item_gruppe';

@Component({
  selector: 'gruppe-view',
  templateUrl: './gruppe-view.component.html',
  styleUrls: ['./gruppe-view.component.scss']
})

export class GruppeViewComponent implements OnInit {
  gruppe:Grupper; 
  activegroup: boolean = false; 
  gruppeHistorikk: Historie_List_Item_Gruppe[]; 
  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService,
    private ps: PersonalService

  ) { }

  ngOnInit() {    

    // 1. Last inn alt personell (fordi de har navn etc der)
    // 2. Last inn gruppeHistorier
    // 3. Vis frem de fra personell som finnes i historie sin id.
    // 4. Finn ut hvordan du sorterer og viser frem medlemmer, basert på semester.

      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
        this.gs.getGruppeHistorie(this.gruppe)
          .then(response =>{
             this.gruppeHistorikk = response.json();
             console.log(this.gruppeHistorikk); 
          })
        if(this.gruppe.aktiv){
          this.activegroup = true; 
        }
      });
  }

  newGruppe(){
    this.gs.newGruppe(this.gruppe); 
  }

  back() {
    this.router.navigate(['frame']);
  }

  addGruppeHistorikk(){
    this.gs.selectGruppe(this.gruppe);
    this.router.navigate(['frame/add-gruppehistorikk'])
  }

  transferToSemester(){
    this.gs.selectGruppe(this.gruppe);
    this.router.navigate(['frame/semester-transfer']);
  }


}
