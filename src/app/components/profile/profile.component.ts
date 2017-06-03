import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteCourseDialog } from './../../dialogs/delete-course/delete-course.component';
import { DeleteContactDialog } from './../../dialogs/delete-contact/delete-contact.component'; 
@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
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
    let dialogRef = this.dialog.open(DeleteCourseDialog, {
      width: '400px',
      height: '200px',
      data: course
    }); 
    dialogRef.afterClosed().subscribe(result =>{
      if(result){ this.deleteCourse(course)}; 
    }); 

  }

  openDeleteContactDialog(contact:any){
    let dialogRef =this.dialog.open(DeleteContactDialog, {
      width:'400px',
      height:'200px',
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
