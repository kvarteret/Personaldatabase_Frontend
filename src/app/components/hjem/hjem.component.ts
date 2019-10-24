import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RouteConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-hjem',
    templateUrl: './hjem.component.html',
    styleUrls: ['./hjem.component.scss']
})
export class HjemComponent implements OnInit {

    constructor(
        private router: Router
    ) { }

    ngOnInit() { }

    navigate(destination: number) {
        let route = null;
        switch (destination) {
            case 0:
                route = RouteConstants.Personnel;
                break;
            case 1:
                route = RouteConstants.Groups;
                break;
            case 2:
                route = RouteConstants.Courses;
                break;
            case 3:
                route = RouteConstants.Users;
                break;
            case 4:
                route = RouteConstants.NyeFrivillige;
                break;
        }
        this.router.navigate([RouteConstants.Frame + '/' + route]);
    }
}
