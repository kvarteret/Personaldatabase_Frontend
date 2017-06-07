import { Injectable } from '@angular/core';
import { Headers, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Administratorer } from './../models/Administratorer';


@Injectable()
export class BrukerService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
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
    }

    selectAdministrator(administrator: Administratorer) {
        this.dataStore.selectedAdministrator = administrator;
        this._selectedAdministrator.next(Object.assign({}, this.dataStore).selectedAdministrator);
        //TODO sett som cookie, s� slipper vi problemer med refresh.
    }

    updateAdministrator(administrator: Administratorer) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.administratorList.length; i++) {
            if (administrator.id == this.dataStore.administratorList[i].id) {
                this.dataStore.administratorList[i] = administrator;
                //TODO push til backend;
                result = true;
                return result;
            }
        }
        return result;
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

}