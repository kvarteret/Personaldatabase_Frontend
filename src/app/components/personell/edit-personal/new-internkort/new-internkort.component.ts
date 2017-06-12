import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { PersonalService } from './../../../../services/personal.service';
import { Personal } from './../../../../models/personal'; 
import { Personal_kort } from './../../../../models/personal_kort'; 
import { Router } from '@angular/router';

@Component({
  selector: 'new-internkort',
  templateUrl: './new-internkort.component.html',
  styleUrls: ['./new-internkort.component.scss']
})

export class NewInternkortComponent implements OnInit {
  personal: Personal; 
  internkort: Personal_kort = new Personal_kort; 
  gender: string = "u"; 

  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) { }

  ngOnInit() {
    this.ps.selectedPersonal.subscribe(result=>{
      this.personal = result; 
    }) 
  }

  newInternkort() {
    let internkort = this.internkort;
    internkort.id_personal = this.personal.id; 
    delete internkort.id;
    delete internkort.opprettet; 
    let result = this.ps.addInternkort(this.internkort)
    .then(response=>{
    this.router.navigate(['frame/edit-person']);

    })
    let snackBarRef = this.snackBar.open('Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' er lagret.');
    setTimeout(function () {
      snackBarRef.dismiss();
    }, 2000);

  }

  back(){
    this.router.navigate(['frame/edit-person']); 
  }

}
