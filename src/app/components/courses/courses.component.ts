import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  groups = [
    { name: 'Skjenkekontroll' },
    { name: 'Makt og Etikk' },
    { name: 'Industrilakkering' }
  ]
  constructor() { }

  ngOnInit() {
  }

}
