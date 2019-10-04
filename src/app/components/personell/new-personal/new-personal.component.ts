import { Component, OnInit } from '@angular/core';
import { DateAdapter } from '@angular/material';
import { Location } from '@angular/common';
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { PersonalService } from './../../../services/personal.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-new-personal',
    templateUrl: './new-personal.component.html',
    styleUrls: ['./new-personal.component.scss']
})

export class NewPersonalComponent implements OnInit {
    personal = new Personal();
    gender = 'u';
    startDate: Date;

    constructor(
        private location: Location,
        private ps: PersonalService,
        private snackBar: SnackBarService,
        private dateAdapter: DateAdapter<Date>
    ) {
        this.dateAdapter.setLocale('nb-NO');
    }

    ngOnInit() {
        this.setDatePickerStart();
    }

    newPersonal(): void {
        if (!this.personal.fornavn) {
            this.snackBar.showMissingInputFeedback('Fornavn');
            return;
        }
        if (!this.personal.etternavn) {
            this.snackBar.showMissingInputFeedback('Etternavn');
            return;
        }
        if (!this.personal.telefon) {
            this.snackBar.showMissingInputFeedback('Telefon');
            return;
        }
        if (!this.personal.fodselsdato) {
            this.snackBar.showMissingInputFeedback('Fødselsdato');
            return;
        }
        if (!this.personal.gateadresse) {
            this.snackBar.showMissingInputFeedback('Gateadresse');
            return;
        }

        this.personal.kjonn = this.gender;
        var newDate = this.personal.fodselsdato;
        var timeZone = newDate.getTimezoneOffset();
        newDate.setMinutes(-timeZone);
        this.personal.fodselsdato=newDate;
        this.ps.insertPersonal(this.personal).then(success => {
            if (success) {
                this.ps.getPersonell().then((personnel) => {
                    this.personal.id = personnel[0].id;
                    console.log(JSON.stringify(this.personal));
                    if (this.personal.profileImg) {
                        this.ps.uploadProfileImg(this.personal.profileImg, this.personal).then((uploaded) => {
                            if (!uploaded) {
                                this.snackBar.showCustomFeedback('Error uploading profile image.');
                            }
                        });
                    }
                });
                this.ps.resetSearchPersonnel();
                this.back();
            }
        });
    }

    _keyPress(event: any): void {
        const pattern = /^[0-9]*$/;
        let string;
        const inputChar = String.fromCharCode(event.charCode);
        if (this.personal.postnummerid !== null) { string = this.personal.postnummerid.toString(); } else { string = ''; }
        if (!pattern.test(inputChar)) {
            if (event.charCode === 0) {
                return;
            } else {
                event.preventDefault();
            }
        }
    }

    setDatePickerStart(): void {
        const year = new Date(Date.now()).getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
    }

    private isBirthDateConsistent(birthDate: any): boolean {
        const pattern = new RegExp('[0-9]{2}.[0-9]{2}.[0-9]{2}');
        console.log(pattern.test(birthDate));
        return true;
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
