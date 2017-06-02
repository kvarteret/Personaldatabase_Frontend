import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
 contacts = [
    { name: 'Emil Knudsen Pamer', phone: '+47 473 26 616' },
    { name: 'Kristoffer Aalhus', phone: '+47 999 92 222' },
    { name: 'Simen Karlsen', phone: '+47 999 92 222' },
    { name: 'Simen Skaret Karlsen', phone: '+47 999 92 222' },
    { name: 'Emil Pamer', phone: '+47 999 92 222' },
    { name: 'Joar Midtun', phone: '+47 999 92 222' },
    { name: 'Joar', phone: '+47 999 92 222' },
    { name: 'Joar Emil Kristoffersen', phone: '+47 999 92 222' },
    { name: 'Emil Kristoffersen', phone: '+47 999 92 222' },
    { name: 'Joar Simensen', phone: '+47 999 92 222' }
  ];

courses = [
  {
    name:'Produksjon', semester:'Vår 2017'
  },
  {
    name:'Drekkeleker', semester:'høst 0001'
  }
]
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
