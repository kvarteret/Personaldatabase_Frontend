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
  currentSemesterHistorikk: Historie_List_Item_Gruppe[] = [];
  secondSemesterHistorikk: Historie_List_Item_Gruppe[] = [];
  thirdSemesterHistorikk: Historie_List_Item_Gruppe[] = [];
  currentSemester: string = "2017 Høst";
  secondSemester: string;
  thirdSemester: string;


  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService,
    private ps: PersonalService

  ) { }

  ngOnInit() {    
      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
        this.gs.getGruppeHistorie(this.gruppe)
          .then(response =>{
             this.gruppeHistorikk = response.json();
             console.log(this.gruppeHistorikk);
             this.calculatePreviousSemesters();
             this.sortBySemester(); 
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

  transferToSemester(fromSemester:string, toSemester:string){
    this.gs.selectGruppe(this.gruppe);
    sessionStorage.setItem("fromSemester", fromSemester);
    sessionStorage.setItem("toSemester", toSemester);
    if (fromSemester == this.thirdSemester){
      sessionStorage.setItem("transferHistorikk", JSON.stringify(this.thirdSemesterHistorikk));
      } else if (fromSemester == this.secondSemester) {
        sessionStorage.setItem("transferHistorikk", JSON.stringify(this.secondSemesterHistorikk));
      } else {
        sessionStorage.setItem("transferHistorikk", JSON.stringify(this.gruppeHistorikk));
      }
    this.router.navigate(['frame/semester-transfer']);
  }

  calculatePreviousSemesters(){
    let year = Number.parseInt(this.currentSemester.slice(0,4));
    let semester = this.currentSemester.slice(5,this.currentSemester.length);
    
    let secondYear;
    let secondSemester;
    let thirdYear;
    let thirdSemester;

    if(semester == "Vår"){
      secondYear = year-1;
      secondSemester = "Høst";
      thirdYear = year-1;
      thirdSemester = "Vår";
    } else {
      secondYear = year;
      secondSemester = "Vår";
      thirdYear = year-1;
      thirdSemester = "Høst";
    }

    this.secondSemester = secondYear + " " + secondSemester;
    this.thirdSemester = thirdYear + " " + thirdSemester;
    console.log(this.secondSemester);
    console.log(this.thirdSemester);
  }

  sortBySemester(){
    this.gruppeHistorikk.forEach(historie => {
      if(historie.semester == this.currentSemester){ this.currentSemesterHistorikk.push(historie); } 
      else if (historie.semester == this.secondSemester){ this.secondSemesterHistorikk.push(historie); } 
      else if (historie.semester == this.thirdSemester){ this.thirdSemesterHistorikk.push(historie); }
    });
      console.log(this.currentSemesterHistorikk); 
      console.log(this.secondSemesterHistorikk); 
      console.log(this.thirdSemesterHistorikk); 
  }

}
