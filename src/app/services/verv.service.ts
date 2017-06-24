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
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server: string;

    private dataStore: {
        verv: Verv[]
    }

    verv: Observable<Verv[]>;
    private _verv: BehaviorSubject<Verv[]>;


    constructor(
        private http: Http,
        private ss: ServerService
    ) {
        this.dataStore = {
            verv: []
        }
        this.server = this.ss.server;
        this._verv = new BehaviorSubject<Verv[]>(null);
        this.verv = this._verv.asObservable();

    }

    getAllVervForGruppe(gruppeId: number) {
        return this.http.get(this.server + 'verv/getallforgruppe/' + gruppeId)
            .toPromise()
            .then(verv => {
                let decoded = verv.json();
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

    updateVerv(verv: Verv) {
        console.log(verv);
        let outverv: OutVerv = new OutVerv();
        outverv.id = verv.id;
        outverv.pingvinpoeng = verv.pingvinpoeng;
        outverv.verv = verv.verv;
        let body = JSON.stringify(outverv);
        console.log(body);
        return this.http.post(this.server + 'verv/update', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    addVerv(verv) {
        let obj = JSON.stringify(verv);
        return this.http.post(this.server + 'verv/add', obj, this.options)
            .toPromise()
            .then(response => {

                this.dataStore.verv.push(verv);
            })
            .catch();
    }

    deleteVerv(verv) {
        return this.http.get(this.server + 'verv/remove/' + verv.id)
            .toPromise()
            .then(response => {
                for (var i = 0; i < this.dataStore.verv.length; i++) {
                    if (verv.id == this.dataStore.verv[i].id) {
                        this.dataStore.verv.splice(i, 1);
                        this._verv.next(Object.assign({}, this.dataStore).verv);
                    }
                }
            })
            .catch();
    }
}
