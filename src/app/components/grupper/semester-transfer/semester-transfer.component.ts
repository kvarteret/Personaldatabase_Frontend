import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';
import { PersonalService } from './../../../services/personal.service'; 
import { Personal } from './../../../models/personal'; 
@Component({
  selector: 'semester-transfer',
  templateUrl: './semester-transfer.component.html',
  styleUrls: ['./semester-transfer.component.scss']
})
export class SemesterTransferComponent implements OnInit {
  gruppe:Grupper; 
  gruppePersonell: Personal[]; 
  personell: Personal[]; 
  transferPersonell: Personal[];

  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService,
    private ps: PersonalService

  ) { }

  ngOnInit() {    
      this.ps.getPersonell(); 
      this.ps.personell.subscribe(result => {
        this.gruppePersonell = result.slice(0,5);
      });

      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
      });
      this.transferPersonell = [];
  }

  back() {
    this.router.navigate(['frame']);
  }

 addToTransfer(person:Personal){
 if (!this.transferPersonell.includes(person)){
            this.transferPersonell[this.transferPersonell.length] = person;
        } else {
            this.transferPersonell.splice(this.transferPersonell.indexOf(person),1);
        }
        console.log(this.transferPersonell);
  }

  transfer(){
    //this.historikkservice.sendThisShit(this.transferPersonell);
    this.gs.selectGruppe(this.gruppe);
    this.router.navigate(['frame/edit-group']);
  }

}