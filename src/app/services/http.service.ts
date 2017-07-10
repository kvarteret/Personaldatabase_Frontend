import { Injectable } from '@angular/core';
import { Request, XHRBackend, RequestOptions, Response, Http, Headers, ResponseContentType } from '@angular/http';
import { MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { Subscriber } from 'rxjs/Subscriber';
import 'rxjs/add/operator/catch';
import 'rxjs/add/observable/throw';
import { saveAs } from 'file-saver';

import { Constants, TokenConstants, AuthFeedbackConstants, RouteConstants } from 'app/constants';
import { Account, RefreshAccount } from 'app/models/account';

@Injectable()
export class ExtendedHttpService extends Http {
    expirationDuration: number;
    refreshingToken = false;

    constructor(backend: XHRBackend, defaultOptions: RequestOptions, private router: Router, private snackBar: MdSnackBar) {
        super(backend, defaultOptions);
    }

    jsonPostNoAuth(url: string, body: string) {
        return super.post(url, body, this.usePostAnonReqOpts()).catch(this.catchErrors());
    }

    jsonPost(url: string, body: string) {
        if (this.shouldRefreshToken()) {
            this.refreshToken();
        }
        return super.post(url, body, this.usePostJsonAuthReqOpts()).catch(this.catchErrors());
    }

    filePost(url: string, file: File) {
        if (this.shouldRefreshToken()) {
            this.refreshToken();
        }
        const formData = new FormData();
        formData.append('file', file);
        return super.post(url, formData, this.usePostImageAuthReqOpts()).catch(this.catchErrors());
    }

    fileDownload(url: string, file: any) {
        if (this.shouldRefreshToken()) {
            this.refreshToken();
        }
        return super.get(url, this.useGetFileAuthReqOpts())
            .map((res: Response) => res.blob())
            .subscribe(
            data => {
                const blob = new Blob([data], this.getMimeTypeFromExtension(file.filetype));
                saveAs(blob, file.filename);
            }, err => {
                console.log(err);
                this.catchErrors();
            });
    }

    private getMimeTypeFromExtension(fileExtension: string): BlobPropertyBag {
        let mimeType: BlobPropertyBag;
        if (fileExtension === '.pdf') {
            mimeType = { type: 'application/pdf' };
        }
        if (fileExtension === '.jpg' || fileExtension === '.jpeg') {
            mimeType = { type: 'images/jpeg' };
        }
        if (fileExtension === '.png') {
            mimeType = { type: 'images/png' };
        }
        return mimeType;
    }

    extendedGet(url: string) {
        if (this.shouldRefreshToken()) {
            this.refreshToken();
        }
        return super.get(url, this.useGetAuthReqOpts()).catch(this.catchErrors());
    }

    fileGet(url: string) {
        if (this.shouldRefreshToken()) {
            this.refreshToken();
        }
        return new Observable((observer: Subscriber<string>) => {
            let objectUrl: string = null;

            super.get(url, this.useGetFileAuthReqOpts()).subscribe(m => {
                objectUrl = URL.createObjectURL(m.blob(), );
                observer.next(objectUrl);
            });

            return () => {
                if (objectUrl) {
                    URL.revokeObjectURL(objectUrl);
                    objectUrl = null;
                }
            };
        });
    }

    calculateExpirationDuration() {
        this.expirationDuration = Date.parse(localStorage.getItem(TokenConstants.Expiration)) - Date.now();
    }

    private shouldRefreshToken() {
        this.calculateExpirationDuration();
        console.log('Expiration duration is ' + this.expirationDuration / 60000 + ' minutes.');

        if (this.expirationDuration < 300000 && !this.refreshingToken) {
            console.log('Refreshing token.');
            return true;
        }
        return false;
    }

    async refreshTokenIfNeeded(): Promise<boolean> {
        while (this.refreshingToken) {
            setTimeout(() => {
                console.log('What is this?');
            }, 150);
        }
        if (this.shouldRefreshToken()) {
            return this.refreshToken();
        }
        return true;
    }

    private refreshToken(): Promise<boolean> {
        this.refreshingToken = true;

        const refreshToken = localStorage.getItem(TokenConstants.RefreshToken);

        const user: Account = JSON.parse(localStorage.getItem(Constants.CurrentUser));

        const body = JSON.stringify(new RefreshAccount(user.username, refreshToken));
        return this.jsonPostNoAuth(Constants.baseUrl + 'account/createtoken', body)
            .toPromise()
            .then(response => {
                const accessToken = response.json() && response.json().access_token;
                if (accessToken) {
                    localStorage.setItem(TokenConstants.AccessToken, JSON.stringify(accessToken));
                    localStorage.setItem(TokenConstants.Expiration, response.json().expiration);
                    console.log('Access token was refreshed.');
                    this.refreshingToken = false;
                    return true;
                }
                this.refreshingToken = false;
                return false;
            })
            .catch(error => {
                this.refreshingToken = false;
                return false;
            });
    }

    private catchErrors() {
        return (res: Response) => {
            if (res.status === 401) {
                if (this.shouldRefreshToken()) {
                    return this.refreshToken();
                } else {
                    this.router.navigate([RouteConstants.Login]);
                    this.snackBar.open(AuthFeedbackConstants.InvalidSession, null, {
                        duration: 5000
                    });
                    console.error(AuthFeedbackConstants.InvalidSession);
                    return;
                }
            }
            if (res.status === 403) {
                this.router.navigate([RouteConstants.AccessDenied]);
                this.snackBar.open(AuthFeedbackConstants.AccessDenied, null, {
                    duration: 5000
                });
                console.error(AuthFeedbackConstants.AccessDenied);
                return;
            }
            if (res.text() != null && res.text().length > 0) {
                console.error(res.text());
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

    useGetFileAuthReqOpts() {
        const opts = new RequestOptions({ responseType: ResponseContentType.Blob });
        opts.headers = new Headers();
        this.addAuthorizationHeader(opts.headers);
        return opts;
    }
}
