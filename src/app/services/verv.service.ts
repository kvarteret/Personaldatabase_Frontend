import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Router } from '@angular/router';
import { Verv } from './../models/verv';
import { OutVerv } from './../models/outVerv';
import { ServerService } from './server.service';


@Injectable()
export class VervService {
    private server: string;

    private dataStore: {
        verv: Verv[],
        selectedVerv: Verv
    };

    verv: Observable<Verv[]>;
    private _verv: BehaviorSubject<Verv[]>;

    selectedVerv: Observable<Verv>;
    private _selectedVerv: BehaviorSubject<Verv>;

    constructor(
        private http: Http,
        private ss: ServerService
    ) {
        this.dataStore = {
            verv: [],
            selectedVerv: null
        };

        this.server = this.ss.server;

        this._verv = new BehaviorSubject<Verv[]>(null);
        this.verv = this._verv.asObservable();

        this._selectedVerv = new BehaviorSubject<Verv>(null);
        this.selectedVerv = this._selectedVerv.asObservable();

    }

    getAllVervForGruppe(gruppeId: number) {
        return this.http.get(this.server + 'verv/getallforgruppe/' + gruppeId, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(verv => {
                const decoded = verv.json();
                this.setVerv(decoded);
                return decoded;
            })
            .catch(error => {
                console.log(error);
            });
    }

    setVerv(verv) {
        this.dataStore.verv = verv;
        this._verv.next(Object.assign({}, this.dataStore).verv);
        sessionStorage.setItem('Verv', JSON.stringify(this.dataStore.verv));
    };

    selectVerv(verv) {
        this.dataStore.selectedVerv = verv;
        this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        sessionStorage.setItem('SelectedVerv', JSON.stringify(this.dataStore.selectedVerv))
    }

    checkForSelectedVerv() {
        const sessionVerv = JSON.parse(sessionStorage.getItem('SelectedVerv'));
        if (sessionVerv !== null) {
            this.dataStore.selectedVerv = sessionVerv;
            this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        }
    }

    updateVerv(verv: Verv) {
        const outverv: OutVerv = new OutVerv();
        outverv.id = verv.id;
        outverv.pingvinpoeng = verv.pingvinpoeng;
        outverv.verv = verv.verv;
        const body = JSON.stringify(outverv);
        console.log(body);
        return this.http.post(this.server + 'verv/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    addVerv(verv) {
        const obj = JSON.stringify(verv);
        return this.http.post(this.server + 'verv/add', obj, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {

                this.dataStore.verv.push(verv);
            })
            .catch();
    }

    deleteVerv(verv) {
        return this.http.get(this.server + 'verv/remove/' + verv.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
                for (let i = 0; i < this.dataStore.verv.length; i++) {
                    if (verv.id === this.dataStore.verv[i].id) {
                        this.dataStore.verv.splice(i, 1);
                        this._verv.next(Object.assign({}, this.dataStore).verv);
                    }
                }
            })
            .catch();
    }
}
