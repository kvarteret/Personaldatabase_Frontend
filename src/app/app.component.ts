import { Component } from '@angular/core';
import { IntervalObservable } from 'rxjs/observable/IntervalObservable';
import { ExtendedHttpService } from 'app/services/http.service';
import { Constants, LocalStorageConstants } from 'app/constants';
import { Account, AccountRefreshModel } from 'app/models/account';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent {

    constructor(private http: ExtendedHttpService) { }
}
