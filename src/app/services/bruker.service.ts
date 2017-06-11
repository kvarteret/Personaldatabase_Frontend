import { Injectable } from '@angular/core';
import { Headers,RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Administratorer } from './../models/Administratorer';


@Injectable()
export class BrukerService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server = "http://localhost:5000/api/";

    private dataStore: {
        selectedAdministrator: Administratorer,
        administratorList: Administratorer[]
    }
    selectedAdministrator: Observable<Administratorer>;
    private _selectedAdministrator: BehaviorSubject<Administratorer>;
    administratorList: Observable<Administratorer[]>;
    private _administratorList: BehaviorSubject<Administratorer[]>;

    constructor(
        private http: Http
    ) {
        this.dataStore = {
            selectedAdministrator: null,
            administratorList: []
        }

        this._selectedAdministrator = new BehaviorSubject<Administratorer>(null);
        this.selectedAdministrator = this._selectedAdministrator.asObservable();
        this._administratorList = new BehaviorSubject<Administratorer[]>(null);
        this.administratorList = this._administratorList.asObservable();
        
        this.getAllAdministrators(); 
    }

        getAllAdministrators() {
        this.http.get(this.server + 'administratorer/getall')
            .toPromise()
            .then(administratorer => {
                let decoded = administratorer.json();
                this.setAdministratorer(decoded);
                console.log('administratorer'); 
            })
            .catch(error => {
                console.log(error);
            });
    }
      setAdministratorer(administratorer) {
        this.dataStore.administratorList = administratorer;
        console.log()
        this._administratorList.next(Object.assign({}, this.dataStore).administratorList);
    };

    selectAdministrator(administrator: Administratorer) {
        this.dataStore.selectedAdministrator = administrator;
        this._selectedAdministrator.next(Object.assign({}, this.dataStore).selectedAdministrator);
    }

    updateAdministrator(administrator: Administratorer) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.administratorList.length; i++) {
            if (administrator.id == this.dataStore.administratorList[i].id) {
                console.log('found it'); 
                this.dataStore.administratorList[i] = administrator;
                this._administratorList.next(Object.assign({}, this.dataStore).administratorList); 
                this.updateAdministratorBackend(administrator)
                result = true;
                return result;
            }
        }
        return result;
    }

    updateAdministratorBackend(administrator: Administratorer) {
        let body = "'" + JSON.stringify(administrator) + "'"; 
       return this.http.post(this.server + "administratorer/update",body, this.options)
        .toPromise()
        .catch(error => {
            this.handleError(error); 
        }); 
    }

    DeleteAdministrator(administrator: Administratorer) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.administratorList.length; i++) {
            if (administrator.id == this.dataStore.administratorList[i].id) {
                this.dataStore.administratorList.splice(i, 1);
                //TODO delete backend.
                result = true;
                return result;
            }
        }
        return result;
    }

        handleError(error: any): Promise<any> {
        console.error('An error occurred', error);
        return Promise.reject(error.message || error);
    }
}