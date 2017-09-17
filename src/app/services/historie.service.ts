import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Historie } from './../models/historie';
import { Personal } from '../models/personal';
import { ServerService } from './server.service';
import { ExtendedHttpService } from './http.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { SessionConstants, EntityNameConstants } from 'app/constants';

@Injectable()
export class HistorieService {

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
        private http: ExtendedHttpService,
        private ss: ServerService,
        private snackBar: SnackBarService
    ) {
        this.dataStore = {
            selectedHistorie: null,
            Historier: [],
            personalHistorier: []
        };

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
        sessionStorage.setItem(SessionConstants.SelectedGroupHistory, JSON.stringify(historie));
    }

    checkForSelectedHistorie() {
        const sessionHistorie = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedGroupHistory));
        if (sessionHistorie != null) {
            this.dataStore.selectedHistorie = sessionHistorie;
            this._selectedHistorie.next(Object.assign({}, this.dataStore).selectedHistorie);
        }
    }

    selectHistorier(historier: Historie[]) {
        this.dataStore.Historier = historier;
        this._historier.next(Object.assign({}, this.dataStore).Historier);
        sessionStorage.setItem(SessionConstants.AllGroupHistories, JSON.stringify(historier));
    }

    insertHistorier(historier: Historie[]): Promise<boolean> {
        const body = JSON.stringify(historier);
        return this.http.jsonPost(this.ss.baseUrl + 'historie/addall', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.History);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.History);
                }
                return false;
            });
    }

    updateHistorie(historie): Promise<boolean> {
        const body = JSON.stringify(historie);
        return this.http.jsonPost(this.ss.baseUrl + 'historie/update', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.History);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.History);
                }
                return false;
            });
    }

    deleteHistorie(historie_id: number): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'historie/remove/' + historie_id)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.History);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.History);
                }
                return false;
            });
    }

    getAllPersonalHistorie(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'historie/getallforpersonal/' + id)
            .then(response => {
                const personalHistorier = response.json();
                this.dataStore.personalHistorier = personalHistorier;
                this._personalHistorier.next(Object.assign({}, this.dataStore).personalHistorier);
                sessionStorage.setItem(SessionConstants.AllPersonHistories, JSON.stringify(personalHistorier));
                return personalHistorier;
            });
    }

    addPersonalHistorie(historie): Promise<boolean> {
        const body = JSON.stringify(historie);
        return this.http.jsonPost(this.ss.baseUrl + 'historie/add', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.History);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.History);
                }
                return false;
            });
    }

    getAllPersonalKurs(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'historieKurs/getallforpersonal/' + personal.id);
    }
}
