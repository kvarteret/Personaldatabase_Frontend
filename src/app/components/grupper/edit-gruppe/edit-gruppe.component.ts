import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';

@Component({
  selector: 'edit-gruppe',
  templateUrl: './edit-gruppe.component.html',
  styleUrls: ['./edit-gruppe.component.scss']
})

export class EditGruppeComponent implements OnInit {
  gruppe; 

  constructor(
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog,
    private gs: GrupperService

  ) { }

  ngOnInit() {    
      this.gs.selectedGruppe.subscribe(result=>{
        this.gruppe = result; 
      })
  }

  newGruppe(){
    this.gs.newGruppe(this.gruppe); 
  }

  back() {
    this.router.navigate(['frame']);
  }

}
