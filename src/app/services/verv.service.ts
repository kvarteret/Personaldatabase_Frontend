import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Router } from '@angular/router';
import { Verv, OutVerv } from './../models/verv';
import { ServerService } from './server.service';
import { ExtendedHttpService } from './http.service';


@Injectable()
export class VervService {

    private dataStore: {
        verv: Verv[],
        selectedVerv: Verv
    };

    verv: Observable<Verv[]>;
    private _verv: BehaviorSubject<Verv[]>;

    selectedVerv: Observable<Verv>;
    private _selectedVerv: BehaviorSubject<Verv>;

    constructor(
        private http: ExtendedHttpService,
        private ss: ServerService
    ) {
        this.dataStore = {
            verv: [],
            selectedVerv: null
        };

        this._verv = new BehaviorSubject<Verv[]>(null);
        this.verv = this._verv.asObservable();

        this._selectedVerv = new BehaviorSubject<Verv>(null);
        this.selectedVerv = this._selectedVerv.asObservable();

    }

    getAllVervForGruppe(gruppeId: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'verv/getallforgruppe/' + gruppeId)
            .toPromise()
            .then(verv => {
                const decoded = verv.json();
                this.setVerv(decoded);
                return decoded;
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
        sessionStorage.setItem('SelectedVerv', JSON.stringify(this.dataStore.selectedVerv));
    }

    checkForSelectedVerv() {
        const sessionVerv = JSON.parse(sessionStorage.getItem('SelectedVerv'));
        if (sessionVerv !== null) {
            this.dataStore.selectedVerv = sessionVerv;
            this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        }
    }

    updateVerv(verv: Verv): Promise<boolean> {
        const body = JSON.stringify(new OutVerv(verv));
        return this.http.jsonPost(this.ss.baseUrl + 'verv/update', body)
            .toPromise()
            .then(response => {
                return response.ok;
            });
    }

    addVerv(verv): Promise<boolean> {
        const obj = JSON.stringify(verv);
        return this.http.jsonPost(this.ss.baseUrl + 'verv/add', obj)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.dataStore.verv.push(verv);
                    return true;
                }
            });
    }

    private removeVervFromDataStore(verv: Verv): void {
        for (let i = 0; i < this.dataStore.verv.length; i++) {
            if (verv.id === this.dataStore.verv[i].id) {
                this.dataStore.verv.splice(i, 1);
                this._verv.next(Object.assign({}, this.dataStore).verv);
            }
        }
    }

    deleteVerv(verv): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'verv/remove/' + verv.id)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.removeVervFromDataStore(verv);
                    return true;
                }
            });
    }
}
