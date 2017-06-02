import { Component, ViewEncapsulation, ViewChild } from '@angular/core';
import { MdSidenav } from '@angular/material';


import { Router } from "@angular/router";


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
@ViewChild('sidenav') sidenav: MdSidenav;

  constructor(
    private router: Router
  ) { }

  redirect(destination: string) {
    this.router.navigate([destination])
    this.sidenav.close(); 
  }
}
