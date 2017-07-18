import { Constants } from 'app/constants';
import { Injectable } from '@angular/core';
import { Headers, RequestOptions } from '@angular/http';
import { ExtendedHttpService } from 'app/services/http.service';

import { Account, AccountStatus } from 'app/models/account';

@Injectable()
export class ServerService {
    baseUrl = Constants.BaseUrl;

    constructor(private http: ExtendedHttpService) { }

    pingAsTilskuer() {
        return this.http.get(this.baseUrl + 'debug/pingastilskuer', this.http)
            .toPromise()
            .then(result => {
                console.log(result);
            });
    }

    pingAsGroupAdmin() {
        return this.http.extendedGet(this.baseUrl + 'debug/pingasgruppeadmin')
            .then(result => {
                console.log(result);
            });
    }

    pingGroupAsGroupAdmin(groupId: number) {
        return this.http.extendedGet(this.baseUrl + 'debug/pinggroupasgruppeadmin/' + groupId)
            .then(result => {
                console.log(result);
            });
    }

    pingAsAdmin() {
        return this.http.extendedGet(this.baseUrl + 'debug/pingasadmin')
            .then(result => {
                console.log(result);
            });
    }
}
