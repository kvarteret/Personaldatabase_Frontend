import { Constants } from 'app/constants';
import { Injectable } from '@angular/core';
import { Headers, RequestOptions } from '@angular/http';
import { ExtendedHttpService } from 'app/services/http.service';

import { Account, AccountStatus } from 'app/models/account';

@Injectable()
export class ServerService {
    // public server = 'http://localhost:5000/api/';
    public server = 'http://dev.duodomain.no/api/';

    constructor(private http: ExtendedHttpService) { }

    pingAsTilskuer() {
        return this.http.extendedGet(this.server + 'debug/pingastilskuer')
            .toPromise()
            .then(result => {
                console.log(result);
            });
    }

    pingAsGroupAdmin() {
        return this.http.extendedGet(this.server + 'debug/pingasgruppeadmin')
            .toPromise()
            .then(result => {
                console.log(result);
            });
    }

    pingGroupAsGroupAdmin(groupId: number) {
        return this.http.extendedGet(this.server + 'debug/pinggroupasgruppeadmin/' + groupId)
            .toPromise()
            .then(result => {
                console.log(result);
            });
    }

    pingAsAdmin() {
        return this.http.extendedGet(this.server + 'debug/pingasadmin')
            .toPromise()
            .then(result => {
                console.log(result);
            });
    }
}
