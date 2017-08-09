import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Gruppe } from './../models/grupper';
import { Kurs } from './../models/kurs';
import { ServerService } from './server.service';
import { ExtendedHttpService } from 'app/services/http.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { SessionConstants, EntityNameConstants } from 'app/constants';

@Injectable()
export class GrupperService {

    private dataStore: {
        selectedGruppe: Gruppe,
        grupper: Gruppe[]
    };

    selectedGruppe: Observable<Gruppe>;
    private _selectedGruppe: BehaviorSubject<Gruppe>;

    grupper: Observable<Gruppe[]>;
    private _grupper: BehaviorSubject<Gruppe[]>;

    constructor(
        private http: ExtendedHttpService,
        private ss: ServerService,
        private snackBar: SnackBarService
    ) {
        this.dataStore = {
            selectedGruppe: null,
            grupper: []
        };

        this._selectedGruppe = new BehaviorSubject<Gruppe>(null);
        this.selectedGruppe = this._selectedGruppe.asObservable();

        this._grupper = new BehaviorSubject<Gruppe[]>(null);
        this.grupper = this._grupper.asObservable();
        this.checkForSelectedGruppe();
    }

    getAllGrupper() {
        this.http.extendedGet(this.ss.baseUrl + 'grupper/getall')
            .then(grupper => {
                const decoded = grupper.json();
                this.setGrupper(decoded);
            });
    }

    setGrupper(grupper: Gruppe[]) {
        this.dataStore.grupper = grupper;
        this._grupper.next(Object.assign({}, this.dataStore).grupper);
        sessionStorage.setItem(SessionConstants.AllGroups, JSON.stringify(this.dataStore.grupper));
    };

    checkForGrupper() {
        const sessionGrupper = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedGroup));
        if (sessionGrupper !== null ) {
            this.setGrupper(sessionGrupper);
        }
    }

    selectGruppe(gruppe: Gruppe) {
        this.dataStore.selectedGruppe = gruppe;
        this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        sessionStorage.setItem(SessionConstants.SelectedGroup, JSON.stringify(gruppe));
    }

    checkForSelectedGruppe() {
        const sessionGruppe = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedGroup));
        if (sessionGruppe != null) {
            this.dataStore.selectedGruppe = sessionGruppe;
            this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        }
    }

    getGruppe(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/get/' + id);

    }

    private addGruppeToDataStore(gruppe: Gruppe): void {
        this.dataStore.grupper.push(gruppe);
        this._grupper.next(Object.assign({}, this.dataStore).grupper);
        this.selectGruppe(gruppe);
    }

    newGruppe(gruppe: Gruppe): Promise<boolean> {
        const body = JSON.stringify(gruppe);
        return this.http.jsonPost(this.ss.baseUrl + 'grupper/add', body)
            .then(response => {
                if (response.ok) {
                    const id = response.json();
                    gruppe.id = id;
                    this.addGruppeToDataStore(gruppe);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Group);
                    return true;
                }
            }).catch(error => {
                if (error.status === 409) {
                    this.snackBar.showCustomFeedback('Gruppenavnet \'' + gruppe.navn + '\' er allerede i bruk.');
                } else if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Group);
                }
                return false;
            });
    }

    private updateGruppeInDataStore(gruppe: Gruppe) {
        for (let i = 0; i < this.dataStore.grupper.length; i++) {
            if (gruppe.id === this.dataStore.grupper[i].id) {
                this.dataStore.grupper[i] = gruppe;
                this._grupper.next(Object.assign(Object, this.dataStore).grupper);
            }
        }
    };

    updateGruppe(gruppe: Gruppe): Promise<boolean> {
        const body = JSON.stringify(gruppe);
        return this.http.jsonPost(this.ss.baseUrl + 'grupper/update', body)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Group);
                    this.updateGruppeInDataStore(gruppe);
                    return true;
                }
            }).catch(error => {
                if (error.status === 409) {
                    this.snackBar.showCustomFeedback('Gruppenavnet \'' + gruppe.navn + '\' er allerede i bruk.');
                } else if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Group);
                }
                return false;
            });
    }

    private removeGruppeFromDataStore(gruppe: Gruppe): void {
        for (let i = 0; i < this.dataStore.grupper.length; i++) {
            if (gruppe.id === this.dataStore.grupper[i].id) {
                this.dataStore.grupper.splice(i);
                this._grupper.next(Object.assign({}, this.dataStore).grupper);
            }
        }
    };

    removeGruppe(gruppe: Gruppe): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/remove/' + gruppe.id)
            .then(response => {
                if (response.ok) {
                    this.removeGruppeFromDataStore(gruppe);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Group);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Group);
                }
                return false;
            });
    }

    getGruppeHistorie(gruppe: Gruppe) {
        return this.http.extendedGet(this.ss.baseUrl + 'historie/getallforgruppe/' + gruppe.id);
    }

    addGruppeKurs(gruppe: Gruppe, kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/addgroupkurs/' + gruppe.id + '/' + kurs.id);
    }

    removeGruppeKurs(gruppe: Gruppe, kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/removegroupkurs/' + gruppe.id + '/' + kurs.id);
    }

    getAssociatedKurs(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/getassociatedkurs/' + id);
    }

    getCurrentSemester() {
        return this.http.extendedGet(this.ss.baseUrl + 'search/getcurrentsemester');
    }

    addGroupAdmin(groupId: number, accountId: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/addgroupadmin/' + groupId + '/' + accountId);
    }

    removeGroupAdmin(groupId: number, accountId: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'grupper/removegroupadmin/' + groupId + '/' + accountId);
    }

}
