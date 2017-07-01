import { Constants } from 'app/constants';
import { Injectable } from '@angular/core';
import { Headers, Http, RequestOptions } from '@angular/http';

import { Account, AccountStatus } from 'app/models/account';

@Injectable()
export class ServerService {
    public server = 'http://localhost:5000/api/';
    // public server = 'http://dev.duodomain.no/api/';

    constructor(private http: Http) { }

    private getBearerToken() {
        return 'bearer ' + JSON.parse(localStorage.getItem(Constants.AuthToken)).Token;
    }

    private addAuthorizationHeader(header: Headers) {
        return header.append('Authorization', this.getBearerToken());
    }

    private addApplicationJsonHeader(header: Headers) {
        return header.append('Content-Type', 'application/json');
    }

    private addApplicationPdfHeader(header: Headers) {
        return header.append('Content-Type', 'application/pdf');
    }

    usePostImageAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        return new RequestOptions({ headers: header });
    }

    usePostPdfAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        this.addApplicationPdfHeader(header);
        return new RequestOptions({ headers: header });
    }

    usePostJsonAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        this.addApplicationJsonHeader(header);
        return new RequestOptions({ headers: header });
    }

    usePostAnonReqOpts() {
        const header = new Headers();
        this.addApplicationJsonHeader(header);
        return new RequestOptions({ headers: header });
    }

    useGetAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        return new RequestOptions({ headers: header });
    }

    pingAsTilskuer() {
        return this.http.get(this.server + 'debug/pingastilskuer', this.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                console.log(result);
            })
            .catch(error => {
                console.log(error);
            });
    }

    pingAsGroupAdmin() {
        return this.http.get(this.server + 'debug/pingasgruppeadmin', this.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                console.log(result);
            })
            .catch(error => {
                console.log(error);
            });
    }

    pingGroupAsGroupAdmin(groupId: number) {
        return this.http.get(this.server + 'debug/pinggroupasgruppeadmin/' + groupId, this.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                console.log(result);
            })
            .catch(error => {
                console.log(error);
            });
    }

    pingAsAdmin() {
        return this.http.get(this.server + 'debug/pingasadmin', this.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                console.log(result);
            })
            .catch(error => {
                console.log(error);
            });
    }

    userClaims() {
        return this.http.get(this.server + 'debug/claims', this.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                console.log(result);
            })
            .catch(error => {
                console.log(error);
            });
    }
}
