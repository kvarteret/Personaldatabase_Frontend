import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { PersonalService } from './../../../../services/personal.service';
import { Personal } from './../../../../models/personal';
import { Personal_kort } from './../../../../models/personal_kort';
import { Router } from '@angular/router';

@Component({
  selector: 'edit-internkort',
  templateUrl: './edit-internkort.component.html',
  styleUrls: ['./edit-internkort.component.scss']
})

export class EditInternkortComponent implements OnInit {
  personal: Personal;
  internkort;

  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) { }

  ngOnInit() {
    this.ps.selectedPersonal.subscribe(result => {
      this.personal = result;
    });
    this.ps.selectedInternkort.subscribe(result => {
      this.internkort = result;
    })
  }

  newInternkort() {

    delete this.internkort.id;
    delete this.internkort.opprettet;
    let result = this.ps.updateInternkort(this.internkort)
      .then(response => {
        this.router.navigate(['frame/edit-person']);

      })
    let snackBarRef = this.snackBar.open('Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' er lagret.');
    setTimeout(function () {
      snackBarRef.dismiss();
    }, 2000);

  }

  back() {
    this.router.navigate(['frame/edit-person']);
  }

}
