import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material';

// Infoboks som dukker opp på siden med en melding av hvilken som helst type
// Følger konvensjonen av å ta en navn-konstant fra constants.ts og legger en melding

@Injectable()
export class SnackBarService {
    private standardDuration = 5000;

    constructor(private snackBar: MatSnackBar) { }

    showAddSuccessFeedback(entityName: string) {
        this.snackBar.open(entityName + ' ble lagt til.', null, {
            duration: this.standardDuration
        });
    }

    showAddFailureFeedback(entityName: string) {
        this.snackBar.open(entityName + ' ble ikke lagt til', null, {
            duration: this.standardDuration
        });
    }

    showUpdateSuccessFeedback(entityName: string) {
        this.snackBar.open(entityName + ' ble endret.', null, {
            duration: this.standardDuration
        });
    }

    showUpdateFailureFeedback(entityName: string) {
        this.snackBar.open(entityName + ' ble ikke endret.', null, {
            duration: this.standardDuration
        });
    }

    showDeleteSuccessFeedback(entityName: string) {
        this.snackBar.open(entityName + ' ble fjernet.', null, {
            duration: this.standardDuration
        });
    }

    showDeleteFailureFeedback(entityName: string) {
        this.snackBar.open(entityName + ' ble ikke fjernet.', null, {
            duration: this.standardDuration
        });
    }

    showMissingInputFeedback(inputName: string) {
        this.snackBar.open(inputName + ' må vere oppgitt.', null, {
            duration: this.standardDuration
        });
    }

    showCustomFeedback(message: string, duration = this.standardDuration) {
        this.snackBar.open(message, null, {
            duration: duration
        });
    }
}
