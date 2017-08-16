import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';

import { Kurs, KursAddModel } from './../models/kurs';
import { HistorieKurs } from '../models/historie_kurs';
import { ServerService } from './server.service';
import { ExtendedHttpService } from 'app/services/http.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants, SessionConstants } from 'app/constants';

@Injectable()
export class KursService {
    private dataStore: {
        selectedKurs: Kurs,
        kurs: Kurs[]
    };

    selectedKurs: Observable<Kurs>;
    private _selectedKurs: BehaviorSubject<Kurs>;

    kurs: Observable<Kurs[]>;
    private _kurs: BehaviorSubject<Kurs[]>;

    constructor(
        private http: ExtendedHttpService,
        private ss: ServerService,
        private snackBar: SnackBarService
    ) {
        this.dataStore = {
            selectedKurs: null,
            kurs: []
        };

        this._selectedKurs = new BehaviorSubject<Kurs>(null);
        this.selectedKurs = this._selectedKurs.asObservable();

        this._kurs = new BehaviorSubject<Kurs[]>(null);
        this.kurs = this._kurs.asObservable();
        this.checkForSelectedKurs();
    }

    getKurs(id: number): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'kurs/get/' + id)
            .then(kurs => {
                const decoded: Kurs = kurs.json();
                this.selectKurs(decoded);
                return true;
            });
    }

    getAllKurs() {
        this.http.extendedGet(this.ss.baseUrl + 'kurs/getall')
            .then(kurs => {
                const decoded = kurs.json();
                this.setKurs(decoded);
            });
    }

    private setKurs(kurs: Kurs[]) {
        this.dataStore.kurs = kurs;
        this._kurs.next(Object.assign({}, this.dataStore).kurs);
    };

    selectKurs(kurs: Kurs) {
        this.dataStore.selectedKurs = kurs;
        this._selectedKurs.next(Object.assign({}, this.dataStore).selectedKurs);
        this.getAssociatedGrupper(kurs);
        sessionStorage.setItem(SessionConstants.SelectedCourse, JSON.stringify(kurs));
    }

    checkForSelectedKurs() {
        const sessionKurs = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedCourse));
        if (sessionKurs != null) {
            this.dataStore.selectedKurs = sessionKurs;
            this._selectedKurs.next(Object.assign({}, this.dataStore).selectedKurs);
        }
    }

    insertKurs(kurs: KursAddModel): Promise<boolean> {
        const body = JSON.stringify(kurs);
        return this.http.jsonPost(this.ss.baseUrl + 'kurs/add', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Course);
                    const kursId = response.json();
                    this.getKurs(kursId);
                    return true;
                }
            }).catch(error => {
                if (error.status === 409) {
                    this.snackBar.showCustomFeedback('Kursnavnet \'' + kurs.navn + '\' er allerede i bruk.');
                } else if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Course);
                }
                return false;
            });
    }

    insertHistorier(kursHistorier: HistorieKurs[]): Promise<boolean> {
        const body = JSON.stringify(kursHistorier);
        return this.http.jsonPost(this.ss.baseUrl + 'historiekurs/addall', body)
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

    updateKurs(kurs: Kurs): Promise<boolean> {
        const body = JSON.stringify(kurs);
        return this.http.jsonPost(this.ss.baseUrl + 'kurs/update', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Course);
                    this.selectKurs(kurs);
                    return true;
                }
            }).catch(error => {
                if (error.status === 409) {
                    this.snackBar.showCustomFeedback('Kursnavnet \'' + kurs.navn + '\' er allerede i bruk.');
                } else if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Course);
                }
                return false;
            });
    }

    private removeKursFromDataStore(kursId: number): void {
        for (let i = 0; i < this.dataStore.kurs.length; i++) {
            if (kursId === this.dataStore.kurs[i].id) {
                this.dataStore.kurs.splice(i);
                this._kurs.next(Object.assign({}, this.dataStore).kurs);
            }
        }
    }

    removeKurs(kursId: number): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'kurs/remove/' + kursId).then(response => {
            if (response.ok) {
                this.removeKursFromDataStore(kursId);
                return true;
            }
        });
    }

    getKursHistorie(kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'historiekurs/getallforkurs/' + kurs.id);
    }

    removeKursHistorie(id: number): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'historiekurs/remove/' + id).then(response => {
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

    insertKursHistorie(historie: HistorieKurs): Promise<boolean> {
        const body = JSON.stringify(historie);
        return this.http.jsonPost(this.ss.baseUrl + 'historiekurs/add', body).then(response => {
            return true;
        });
    }

    getAssociatedGrupper(kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'kurs/getassociatedgrupper/' + kurs.id).then(response => {
            const grupper = response.json();
            sessionStorage.setItem(SessionConstants.AllAssociatedGroups, JSON.stringify(grupper));
            return grupper;
        });
    }
}
