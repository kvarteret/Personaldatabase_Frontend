import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-personal-dialog',
    templateUrl: 'delete-personal.html',
    styleUrls: ['delete-personal.scss']
})

export class DeletePersonalDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
