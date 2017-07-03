import { Injectable } from '@angular/core';
import { Request, XHRBackend, RequestOptions, Response, Http, Headers } from '@angular/http';
import { MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Constants } from 'app/constants';
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/catch';
import 'rxjs/add/observable/throw';

@Injectable()
export class ExtendedHttpService extends Http {

    constructor(backend: XHRBackend, defaultOptions: RequestOptions, private router: Router, private snackBar: MdSnackBar) {
        super(backend, defaultOptions);
        console.log('Backend is null: ' + (backend == null));
        console.log('Options is null: ' + (defaultOptions == null));
        console.log('Router is null: ' + (router == null));
        console.log('SnackBar is null: ' + (snackBar == null));
    }

    jsonPostNoAuth(url: string, body: string) {
        const thing = super.post(url, body, this.usePostAnonReqOpts()).catch(this.catchErrors());
        console.log(thing);
        return thing;
    }

    jsonPost(url: string, body: string) {
        const thing = super.post(url, body, this.usePostJsonAuthReqOpts()).catch(this.catchErrors());
        console.log(thing);
        return thing;
    }

    filePost(url: string, file: File) {
        const formData = new FormData();
        formData.append('file', file);
        return super.post(url, formData, this.usePostImageAuthReqOpts()).catch(this.catchErrors());
    }

    extendedGet(url: string) {
        return super.get(url, this.useGetAuthReqOpts()).catch(this.catchErrors());
    }

    private catchErrors() {
        return (res: Response) => {
            if (res.status === 401) {
                this.router.navigate(['login']);
                this.snackBar.open('Brukeren ble logget ut på grunn av inaktivitet.', null, {
                    duration: 5000
                });
            }
            if (res.status === 403) {
                this.router.navigate(['access-denied']);
                this.snackBar.open('Brukeren ble logget ut på grunn av inaktivitet.', null, {
                    duration: 5000
                });
            }
            return Observable.throw(res);
        };
    }

    public getBearerToken() {
        return 'bearer ' + JSON.parse(localStorage.getItem(Constants.AuthToken)).Token;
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
