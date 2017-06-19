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
  transferPersonell: Historie_List_Item_Gruppe[];
  fromSemester: string;
  toSemester: string;
  toSemesterNumber: number;
  vervListe: Verv[];
  newHistorikk: Historie[];
  idList: number[];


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
    console.log(this.gruppePersonell);
    console.log(this.toSemester);
      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
      })
      this.vs.getAllVervForGruppe(this.gruppe.id);
        this.vs.verv.subscribe(result => {
            this.vervListe = result;
        });        
      this.idList = [];
      this.newHistorikk = [];
      this.calculateSemester();
      
  }

  back() {
    this.router.navigate(['frame/gruppe-view']);
  }



 toggleTransfer(historie:Historie_List_Item_Gruppe){
 if (!this.idList.includes(historie.id_personal)){
            this.idList[this.idList.length] = historie.id_personal;
        } else {
            this.idList.splice(this.idList.indexOf(historie.id_personal),1);
        }
        console.log(this.idList);
  }

  transfer(){
      this.gruppePersonell.forEach(historikk => {
        if(this.idList.indexOf(historikk.id_personal) > -1) {
          let historie:Historie = new Historie();
          historie.id_gruppe = this.gruppe.id;
          historie.id_personal = historikk.id_personal;
          historie.id_verv = historikk.id_verv;
          historie.semester = this.toSemesterNumber;
          historie.signert_kontrakt = historikk.signert_kontrakt;
          this.newHistorikk.push(historie);
        }
      })

    console.log(this.newHistorikk);
    this.hs.insertHistorier(this.newHistorikk);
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

    isChecked(historie:Historie_List_Item_Gruppe){
      this.transferPersonell.forEach(historikk => {
        if (historikk.id_personal == historie.id_personal) { return true; }
      })
      
    }

}