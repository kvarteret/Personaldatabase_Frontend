import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-account-dialog',
    templateUrl: 'delete-account.component.html',
    styleUrls: ['delete-account.component.scss']
})

export class DeleteAccountDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
