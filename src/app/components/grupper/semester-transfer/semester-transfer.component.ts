import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service'; 
import { Historie_List_Item_Gruppe } from './../../../models/historie_list_item_gruppe';
import { Historie } from '../../../models/historie';
import { VervService } from '../../../services/verv.service';
import { Verv } from '../../../models/verv';
@Component({
  selector: 'semester-transfer',
  templateUrl: './semester-transfer.component.html',
  styleUrls: ['./semester-transfer.component.scss']
})
export class SemesterTransferComponent implements OnInit {
  gruppe:Grupper; 
  gruppePersonell: Historie_List_Item_Gruppe[] = []; 
  fromSemester: string;
  toSemester: string;
  toSemesterNumber: number;
  vervListe: Verv[];
  newHistorikk: Historie_List_Item_Gruppe[];
  sendHistorikk: Historie[];


  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService,
    private hs: HistorieService,
    private vs: VervService
  ) { }

  ngOnInit() {    
    this.gruppePersonell = JSON.parse(sessionStorage.getItem("transferHistorikk"));
    this.fromSemester = sessionStorage.getItem("fromSemester");
    this.toSemester = sessionStorage.getItem("toSemester");
      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
      })
      this.vs.getAllVervForGruppe(this.gruppe.id);
        this.vs.verv.subscribe(result => {
            this.vervListe = result;
        });        
      this.newHistorikk = [];
      this.sendHistorikk = [];
      this.calculateSemester();
      this.newHistorieList();
      
  }

  back() {
    this.router.navigate(['frame/gruppe-view']);
  }

  newHistorieList(){
    this.gruppePersonell.forEach(historie => {
      let newHistorie = new Historie_List_Item_Gruppe();
      newHistorie.id_personal = historie.id_personal;
      newHistorie.signert_kontrakt = false;
      newHistorie.id_verv = null;
      newHistorie.personnavn = historie.personnavn;
      newHistorie.telefon = historie.telefon;
      this.newHistorikk.push(newHistorie);
    })
  }

  transfer(){
      this.newHistorikk.forEach(historikk => {
        console.log(historikk.id_verv);
        console.log(historikk.signert_kontrakt);
        if(historikk.id_verv != null) {
          console.log("Creating new Historie");
          let historie:Historie = new Historie();
          historie.id_gruppe = this.gruppe.id;
          historie.id_personal = historikk.id_personal;
          historie.id_verv = historikk.id_verv;
          historie.semester = this.toSemesterNumber;
          historie.signert_kontrakt = historikk.signert_kontrakt;
          console.log(historie);
          this.sendHistorikk.push(historie);
        }
      })

    console.log(this.sendHistorikk);
    this.hs.insertHistorier(this.sendHistorikk);
    this.gs.selectGruppe(this.gruppe);
    this.router.navigate(['frame/gruppe-view']);
  }

    calculateSemester(){
      let year = Number.parseInt(this.toSemester.slice(0,4));
      let semester;
      if (this.toSemester.slice(4,this.toSemester.length) == "Vår"){ semester = 1; }
      else {semester = 2; }
      let stringTemp = year.toString() + semester.toString();
      this.toSemesterNumber = Number.parseInt(stringTemp);
      console.log(this.toSemesterNumber);
    }

      
    }