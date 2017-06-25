import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-kurs-dialog',
    templateUrl: 'delete-kurs.html',
    styleUrls: ['delete-kurs.scss']
})

export class DeleteKursDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
