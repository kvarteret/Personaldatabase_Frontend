import { Component, OnInit } from '@angular/core';
import { DateAdapter } from '@angular/material';
import { Location } from '@angular/common';
import { GrupperService } from '../../../services/grupper.service';
import { PersonalService } from '../../../services/personal.service';
import { ScreenService } from '../../../services/screen.service';
import { KursService } from '../../../services/kurs.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { timer } from '../../../services/stopwatch';
import { Personal, PersonalHistorikkItem, getFullName } from '../../../models/personal';
import { Gruppe } from '../../../models/grupper';
import { Kurs } from '../../../models/kurs';
import { AvansertSok } from '../../../models/avansert_sok';
import { HistorieKurs } from '../../../models/historie_kurs';

import { Constants, EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-add-kurshistorikk',
    templateUrl: './add-kurshistorikk.component.html',
    styleUrls: ['./add-kurshistorikk.component.scss']
})
export class AddKurshistorikkComponent implements OnInit {

    sessionKey = SessionConstants.AdvancedSearchC;

    constructor(
        private location: Location
    ) { }

    ngOnInit() { }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
