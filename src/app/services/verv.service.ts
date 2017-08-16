import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Verv, VervAddModel } from './../models/verv';
import { ServerService } from './server.service';
import { ExtendedHttpService } from './http.service';
import { SnackBarService } from './snackbar.service';
import { SessionConstants, EntityNameConstants } from 'app/constants';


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
        private ss: ServerService,
        private snackBar: SnackBarService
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
            .then(verv => {
                const decoded = verv.json();
                this.setVerv(decoded);
                return decoded;
            });
    }

    setVerv(verv) {
        this.dataStore.verv = verv;
        this._verv.next(Object.assign({}, this.dataStore).verv);
        sessionStorage.setItem(SessionConstants.AllPositions, JSON.stringify(this.dataStore.verv));
    };

    selectVerv(verv) {
        this.dataStore.selectedVerv = verv;
        this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        sessionStorage.setItem(SessionConstants.SelectedPosition, JSON.stringify(this.dataStore.selectedVerv));
    }

    checkForSelectedVerv() {
        const sessionVerv = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedPosition));
        if (sessionVerv !== null) {
            this.dataStore.selectedVerv = sessionVerv;
            this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        }
    }

    updateVerv(verv: Verv): Promise<boolean> {
        const body = JSON.stringify(new VervAddModel(verv));
        return this.http.jsonPost(this.ss.baseUrl + 'verv/update', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Position);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Position);
                }
                return false;
            });
    }

    addVerv(verv): Promise<boolean> {
        const obj = JSON.stringify(verv);
        return this.http.jsonPost(this.ss.baseUrl + 'verv/add', obj)
            .then(response => {
                if (response.ok) {
                    this.dataStore.verv.push(verv);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Position);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Position);
                }
                return false;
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
            .then(response => {
                if (response.ok) {
                    this.removeVervFromDataStore(verv);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Position);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Position);
                }
                return false;
            });
    }
}
