import { Component } from '@angular/core';
import { IntervalObservable } from 'rxjs/observable/IntervalObservable';
import { ExtendedHttpService } from 'app/services/http.service';
import { Constants, TokenConstants } from 'app/constants';
import { Account, RefreshAccount } from 'app/models/account';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent {

    constructor(private http: ExtendedHttpService) {
        // IntervalObservable.create(850000).subscribe(() => {
        //     const expiration = Date.parse(localStorage.getItem(TokenConstants.Expiration));

        //     if (expiration != null && Date.now() > expiration - 60000) {
        //         this.http.refreshToken();
        //     }
        // });
    }
}
