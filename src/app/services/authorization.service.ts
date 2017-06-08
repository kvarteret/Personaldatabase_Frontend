import { Injectable } from '@angular/core';
import { Http, Headers, Request, RequestOptions, RequestOptionsArgs } from '@angular/http';
import { Router } from '@angular/router';

import { Administratorer } from './../models/administratorer';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable()
export class AuthorizationService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server = "http://localhost:5000/api/";

    bruker: Observable<Administratorer>;
    private _bruker: BehaviorSubject<Administratorer>;

    private dataStore: {
        bruker: Administratorer
    }

    constructor(
        private http: Http,
        private router: Router
    ) {
        this.dataStore = {
            bruker: null
        };

        this._bruker = new BehaviorSubject<Administratorer>(null);
        this.bruker = this._bruker.asObservable();
        this.checkForStoredBruker();

    }

    checkForStoredBruker() {
        var sessionBruker = JSON.parse(sessionStorage.getItem("KvarteretBruker"));
        if (sessionBruker != null) {
            this.dataStore.bruker = sessionBruker;
            this._bruker.next(Object.assign({}, this.dataStore).bruker);
            this.router.navigate(['frame']);
        }
    }

    login(email: string, password: string) {
        let credentials = {
            username: email,
            password: password
        }

        let body = "'" + JSON.stringify(credentials) + "'";
        return this.http.post(this.server + 'administratorer/login', body, this.options)
            .toPromise()
            .then(response => { this.statusChecker(response); })
            .catch(this.handleError);
    }

    logout() {
        sessionStorage.removeItem("KvarteretBruker");
        this.router.navigate(["/login"]);
    }

    statusChecker(response) {
        switch (response.status) {
            case 200:
                let id = response.json();
                this.getBruker(id);
                break;
            case 401:
                console.log('wrong credentials');
                break;
            case 404:
                console.log('Not found');
            default:
                console.log('something went wrong');
                break;
        }
    }

    getBruker(id: number) {
        this.http.get(this.server + 'administratorer/get/' + id)
            .toPromise()
            .then(response => {
                let bruker = response.json();
                this.storeLoginSession(bruker);
                this.router.navigate(['frame']);
            })
            .catch(this.handleError);
    }

    storeLoginSession(bruker: Administratorer) {
        sessionStorage.setItem('KvarteretBruker', JSON.stringify(bruker));
    }

    handleError(error: any): Promise<any> {
        console.error('An error occurred', error);
        return Promise.reject(error.message || error);
    }
}
