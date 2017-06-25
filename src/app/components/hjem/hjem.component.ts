import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-hjem',
  templateUrl: './hjem.component.html',
  styleUrls: ['./hjem.component.scss']
})
export class HjemComponent implements OnInit {

  constructor(
    private router: Router
  ) { }

  ngOnInit() {

  }

  navigate(route: string) {
    this.router.navigate(['/frame/' + route]);
  }
}
