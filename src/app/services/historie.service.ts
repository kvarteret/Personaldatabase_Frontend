import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Router } from '@angular/router';
import { Historie } from './../models/historie';
import { ServerService } from './server.service'; 


@Injectable()
export class HistorieService {
private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server: string; 

    private dataStore: {
        selectedHistorie: Historie,
        Historier: Historie[]
    }
  
    selectedHistorie: Observable<Historie>;
    private _selectedHistorie: BehaviorSubject<Historie>;
    Historier: Observable<Historie[]>;
    private _historier: BehaviorSubject<Historie[]>;


    constructor(
        private http: Http,
        private ss: ServerService
    ) {
        this.dataStore = {
            selectedHistorie: null,
            Historier: []
        }
        this.server = this.ss.server; 
        this._historier = new BehaviorSubject<Historie[]>(null);
        this.Historier = this._historier.asObservable();
        
    }

    selectHistorie(historie: Historie) {
        this.dataStore.selectedHistorie = historie; 
        this._selectedHistorie.next(Object.assign({}, this.dataStore).selectedHistorie); 
        sessionStorage.setItem('SelectedHistorie', JSON.stringify(historie));
    }

    selectHistorier(historier: Historie[]){
        this.dataStore.Historier = historier;
        this._historier.next(Object.assign({}, this.dataStore).Historier);
        sessionStorage.setItem('Historier', JSON.stringify(historier));
    }

    insertHistorier(historier: Historie[]){
        let body = JSON.stringify(historier);
        console.log("Making History!");
        return this.http.post(this.server + 'historie/addall', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                let idList = response.json();
                console.log("Historie ID-list incoming");
                console.log(idList);
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updateHistorie(historie: Historie){
        let body = JSON.stringify(historie);
        console.log("Making History!");
        return this.http.post(this.server + 'historie/update', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    deleteHistorie(historie_id: number){
        console.log("Making History!");
        return this.http.get(this.server + 'historie/remove/' + historie_id, { headers: this.headers })
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

}
