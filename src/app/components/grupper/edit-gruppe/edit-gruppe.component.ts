import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';
import { PersonalService } from './../../../services/personal.service'; 
import { Personal } from './../../../models/personal';
import { Historie } from './../../../models/historie';

@Component({
  selector: 'edit-gruppe',
  templateUrl: './edit-gruppe.component.html',
  styleUrls: ['./edit-gruppe.component.scss']
})

export class EditGruppeComponent implements OnInit {
  gruppe:Grupper; 
  activegroup: boolean = false; 
  gruppePersonell: Personal[]; 
  personell: Personal[]; 
  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService,
    private ps: PersonalService

  ) { }

  ngOnInit() {    

      this.ps.personell.subscribe(result => {
        this.gruppePersonell = result.slice(0,5);
      });

      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
        this.gs.getGruppeHistorie(this.gruppe)
          .then(response =>{
             this.gruppePersonell = response.json(); 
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
