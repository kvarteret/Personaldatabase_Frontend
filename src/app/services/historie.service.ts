import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Router } from '@angular/router';
import { Historie } from './../models/historie';
import { Personal } from '../models/personal';
import { ServerService } from './server.service';

@Injectable()
export class HistorieService {
    private server: string;

    private dataStore: {
        selectedHistorie: Historie,
        Historier: Historie[]
        personalHistorier: Historie[]
    };

    selectedHistorie: Observable<Historie>;
    private _selectedHistorie: BehaviorSubject<Historie>;

    Historier: Observable<Historie[]>;
    private _historier: BehaviorSubject<Historie[]>;

    personalHistorier: Observable<Historie[]>;
    private _personalHistorier: BehaviorSubject<Historie[]>;

    constructor(
        private http: Http,
        private ss: ServerService
    ) {
        this.dataStore = {
            selectedHistorie: null,
            Historier: [],
            personalHistorier: []
        };

        this.server = this.ss.server;

        this._historier = new BehaviorSubject<Historie[]>(null);
        this.Historier = this._historier.asObservable();

        this._selectedHistorie = new BehaviorSubject<Historie>(null);
        this.selectedHistorie = this._selectedHistorie.asObservable();

        this._personalHistorier = new BehaviorSubject<Historie[]>(null);
        this.personalHistorier = this._personalHistorier.asObservable();
    }

    selectHistorie(historie: Historie) {
        this.dataStore.selectedHistorie = historie;
        this._selectedHistorie.next(Object.assign({}, this.dataStore).selectedHistorie);
        sessionStorage.setItem('SelectedHistorie', JSON.stringify(historie));
    }

    checkForSelectedHistorie() {
        const sessionHistorie = JSON.parse(sessionStorage.getItem('SelectedHistorie'));
        if (sessionHistorie != null) {
            this.dataStore.selectedHistorie = sessionHistorie;
            this._selectedHistorie.next(Object.assign({}, this.dataStore).selectedHistorie);
        }
    }

    selectHistorier(historier: Historie[]) {
        this.dataStore.Historier = historier;
        this._historier.next(Object.assign({}, this.dataStore).Historier);
        sessionStorage.setItem('Historier', JSON.stringify(historier));
    }

    insertHistorier(historier: Historie[]) {
        const body = JSON.stringify(historier);
        console.log('Making History!');
        return this.http.post(this.server + 'historie/addall', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                const idList = response.json();
                console.log('Historie ID-list incoming');
                console.log(idList);
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updateHistorie(historie) {
        const body = JSON.stringify(historie);
        console.log('Making History!');
        return this.http.post(this.server + 'historie/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    deleteHistorie(historie_id: number) {
        console.log('Making History!');
        return this.http.get(this.server + 'historie/remove/' + historie_id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    getAllPersonalHistorie(id: number) {
        return this.http.get(this.server + 'historie/getallforpersonal/' + id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(
            response => {
                this.dataStore.personalHistorier = response.json();
                sessionStorage.setItem('PersonalHistorier', JSON.stringify(this.personalHistorier));
                this._personalHistorier.next(Object.assign({}, this.dataStore).personalHistorier);
                return this.dataStore.personalHistorier;
            })
            .catch();
    }

    addPersonalHistorie(historie) {
        const body = JSON.stringify(historie);
        return this.http.post(this.server + 'historie/add', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .catch();
    }

    getAllPersonalKurs(personal: Personal) {
        return this.http.get(this.server + 'historieKurs/getallforpersonal/' + personal.id, this.ss.useGetAuthReqOpts())
        .toPromise()
        .catch();
    }
}
