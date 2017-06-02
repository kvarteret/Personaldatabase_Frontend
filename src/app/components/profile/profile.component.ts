import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {

user: object = {
  name: 'Kristoffer Aalhus',
  number: '+47 976 281 55', 
  email: 'kristoffer.aalhus@gmail.com',
  male: true
}  

  constructor() {
   }

  ngOnInit() {
  
  }


saveUser(){
  console.log(JSON.stringify(this.user)); 
}


}
