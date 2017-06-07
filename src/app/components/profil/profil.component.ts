import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteKursDialog } from './../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialog } from './../../dialogs/delete-paarorende/delete-paarorende.component'; 
@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
  contacts = [
    { id: 1, name: 'Emil Knudsen Pamer', phone: '+47 473 26 616' },
    { id: 2, name: 'Kristoffer Aalhus', phone: '+47 999 92 222' },
    { id: 3, name: 'Simen Karlsen', phone: '+47 999 92 222' }
  ];

  courses = [
    { id: 1, name: 'Produksjon', semester: 'Vår 2017' },
    { id: 2, name: 'Drekkeleker', semester: 'høst 0001' }
  ]

  user: object = {
    name: 'Kristoffer Aalhus',
    number: '+47 976 281 55',
    email: 'kristoffer.aalhus@gmail.com',
    male: true
  }

  constructor(
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) { }

  ngOnInit() {

  }


  deleteCourse(course:any){
    for(var i = 0; i< this.courses.length; i++){
      if(course.id === this.courses[i].id){
        this.courses.splice(i,1); 
        //DELETE IN DATABASE
        return; 
      }
    }
  }

  deleteContact(contact:any){
    for(var i = 0; i< this.contacts.length; i++){
      if(contact.id === this.contacts[i].id){
        this.contacts.splice(i,1); 
        //DELETE IN DATABASE
        return;  
      }
    }
  }
  openDeleteCourseDialog(course: any) {
    let dialogRef = this.dialog.open(DeleteKursDialog, {
      data: course
    }); 
    dialogRef.afterClosed().subscribe(result =>{
      if(result){ this.deleteCourse(course)}; 
    }); 

  }

  openDeleteContactDialog(contact:any){
    let dialogRef =this.dialog.open(DeletePaarorendeDialog, {
      data: contact
    }); 
        dialogRef.afterClosed().subscribe(result =>{
      if(result){ this.deleteContact(contact)}; 
    }); 
  }


  saveUser() {
    console.log(JSON.stringify(this.user));
    let snackBarRef = this.snackBar.open('Profilen er lagret');
    setTimeout(function () {
      snackBarRef.dismiss();
    }, 2000);



  }


}
