import { Component } from '@angular/core';
import { ExtendedHttpService } from 'app/services/http.service';
import { Constants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent {

    constructor(private http: ExtendedHttpService) {
        console.log(Constants.DeployVersion);
    }
}
