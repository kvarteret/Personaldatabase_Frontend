import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Router } from '@angular/router';
import { Verv } from './../models/verv';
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

getAllVervForGruppe(gruppeId: number){
        return this.http.get(this.server + 'verv/getallforgruppe/' + gruppeId)
            .toPromise()
           .then(verv => {
                let decoded = verv.json();
                this.setVerv(decoded);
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

}
