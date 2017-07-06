import { Injectable } from '@angular/core';
import { Request, XHRBackend, RequestOptions, Response, Http, Headers } from '@angular/http';
import { MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/catch';
import 'rxjs/add/observable/throw';

import { Constants, TokenConstants, AuthFeedbackConstants } from 'app/constants';
import { Account, RefreshAccount } from 'app/models/account';

@Injectable()
export class ExtendedHttpService extends Http {

    constructor(backend: XHRBackend, defaultOptions: RequestOptions, private router: Router, private snackBar: MdSnackBar) {
        super(backend, defaultOptions);
    }

    jsonPostNoAuth(url: string, body: string) {
        return super.post(url, body, this.usePostAnonReqOpts()).catch(this.catchErrors());
    }

    jsonPost(url: string, body: string) {
        return super.post(url, body, this.usePostJsonAuthReqOpts()).catch(this.catchErrors());
    }

    filePost(url: string, file: File) {
        const formData = new FormData();
        formData.append('file', file);
        return super.post(url, formData, this.usePostImageAuthReqOpts()).catch(this.catchErrors());
    }

    extendedGet(url: string) {
        return super.get(url, this.useGetAuthReqOpts()).catch(this.catchErrors());
    }

    refreshToken() {
        const refreshToken = localStorage.getItem(TokenConstants.RefreshToken);

        const user: Account = JSON.parse(localStorage.getItem(Constants.CurrentUser));

        const body = JSON.stringify(new RefreshAccount(user.username, refreshToken));

        this.jsonPostNoAuth(Constants.baseUrl + 'account/createtoken', body)
        .toPromise()
        .then(response => {
            const accessToken = response.json() && response.json().access_token;
            if (accessToken) {
                localStorage.setItem(TokenConstants.AccessToken, JSON.stringify(accessToken));
                localStorage.setItem(TokenConstants.Expiration, response.json().expiration);
                console.log('Access token was refreshed.');
            }
        });
    }

    private catchErrors() {
        return (res: Response) => {
            if (res.status === 401) {
                this.router.navigate(['login']);
                this.snackBar.open(AuthFeedbackConstants.InvalidSession, null, {
                    duration: 5000
                });
            }
            if (res.status === 403) {
                this.router.navigate(['access-denied']);
                this.snackBar.open(AuthFeedbackConstants.AccessDenied, null, {
                    duration: 5000
                });
            }
            return Observable.throw(res);
        };
    }

    public getBearerToken() {
        return 'bearer ' + JSON.parse(localStorage.getItem(TokenConstants.AccessToken));
    }

    public getRefreshToken() {
        return JSON.parse(localStorage.getItem(TokenConstants.RefreshToken));
    }

    public getAccessExpiration() {
        return Date.parse(localStorage.getItem(TokenConstants.Expiration));
    }

    private addAuthorizationHeader(header: Headers) {
        return header.append('Authorization', this.getBearerToken());
    }

    private addApplicationJsonHeader(header: Headers) {
        return header.append('Content-Type', 'application/json');
    }

    usePostImageAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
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
}
