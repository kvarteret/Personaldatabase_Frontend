import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loggingIn:boolean = false; 
  constructor(
    private router: Router
  ) { }

  ngOnInit() {
  }


logIn(credentials:any){
  console.log(credentials);
  this.router.navigate(['frame']); 

}
}
