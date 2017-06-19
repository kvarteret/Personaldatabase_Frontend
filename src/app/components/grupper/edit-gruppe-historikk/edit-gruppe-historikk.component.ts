import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';  
import { Historie } from './../../../models/historie';
import { Historie_List_Item_Gruppe } from './../../../models/historie_list_item_gruppe';
import { VervService } from '../../../services/verv.service';
import { Verv } from '../../../models/verv';

@Component({
  selector: 'edit-gruppe-historikk',
  templateUrl: './edit-gruppe-historikk.component.html',
  styleUrls: ['./edit-gruppe-historikk.component.scss']
})

export class EditGruppeHistorikkComponent implements OnInit {
    gruppe:Grupper; 
    selectedHistorikk:Historie_List_Item_Gruppe;
    vervListe: Verv[] = [];
    selectedVerv: Verv;

    constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService,
    private hs: HistorieService,
    private vs: VervService
  ) { }

  ngOnInit() {    
      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
        this.vs.getAllVervForGruppe(this.gruppe.id);
        this.vs.verv.subscribe(result => {
            this.vervListe = result;
    })
        });        
    this.selectedHistorikk = JSON.parse(sessionStorage.getItem("selectedHistorie"));
    console.log(this.selectedHistorikk);

  }

  submit(){
    let historie = new Historie();
    historie.id_gruppe = this.gruppe.id;
    historie.id_personal = this.selectedHistorikk.id_personal;
    historie.id_verv = this.selectedHistorikk.id_verv;
    let year = this.selectedHistorikk.semester.substring(0,4);
    let semester = this.selectedHistorikk.semester.substring(4,this.selectedHistorikk.semester.length);
    let semesterString;
    if (semester == "Vår"){ semesterString = "1"}
    else {semesterString = "2"}
    console.log(semesterString);
    historie.semester = Number.parseInt(year + semesterString);
    historie.signert_kontrakt = this.selectedHistorikk.signert_kontrakt;
    console.log(historie);
    this.hs.updateHistorie(historie).then( response => {
      console.log(response);
    });
  }

}