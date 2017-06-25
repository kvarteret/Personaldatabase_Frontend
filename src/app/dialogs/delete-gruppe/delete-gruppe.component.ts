import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-gruppe-dialog',
    templateUrl: 'delete-gruppe.html',
    styleUrls: ['delete-gruppe.scss']
})

export class DeleteGruppeDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
