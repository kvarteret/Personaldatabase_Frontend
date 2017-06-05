import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteCourseDialog } from './../../../dialogs/delete-course/delete-course.component';
import { DeleteContactDialog } from './../../../dialogs/delete-contact/delete-contact.component';
import { Person } from './../../../models/person';
import { Contact } from './../../../models/contact'; 
import { PersonelService } from './../../../services/personel.service';
import { Router } from '@angular/router';

@Component({
  selector: 'edit-person',
  templateUrl: './edit-person.component.html',
  styleUrls: ['./edit-person.component.scss']
})

export class EditPersonComponent implements OnInit {
  person: Person = null;
  genderCheck: boolean = false;
  constructor(
    private ps: PersonelService,
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) { }

  ngOnInit() {
    this.ps.selectedPerson.subscribe(result => {
      this.person = result;
      if (this.person.sex == 'male') {
        this.genderCheck = true;
      }
    });
    console.log(this.genderCheck);  
  }


  deleteContact(contact: any) {
    for (var i = 0; i < this.person.contacts.length; i++) {
      if (contact === this.person.contacts[i]) {
        this.person.contacts.splice(i, 1);
        //DELETE IN DATABASE
        return;
      }
    }
  }

  openDeleteContactDialog(contact: any) {
    let dialogRef = this.dialog.open(DeleteContactDialog, {
      data: contact
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deleteContact(contact) };
    });
  }


  savePerson() {
    let result = this.ps.updatePerson(this.person);
    if (result) {
      let snackBarRef = this.snackBar.open('Personalia til ' + this.person.firstName + ' ' + this.person.lastName + ' er lagret.');
      setTimeout(function () {
        snackBarRef.dismiss();
      }, 2000);
    }
    else {
      let snackBarRef = this.snackBar.open('Noe gikk gale! Prøv igjen senere.')
    }
  }

  addContact() {
    this.router.navigate(['frame/new-contact']);
  }

  editContact(contact:Contact){
    this.ps.selectContact(contact);
    this.router.navigate(['/frame/edit-contact']);  
  }
}
