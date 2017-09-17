import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

import { PersonalService } from '../../../services/personal.service';
import { GrupperService } from '../../../services/grupper.service';
import { HistorieService } from '../../../services/historie.service';
import { VervService } from '../../../services/verv.service';
import { ScreenService } from '../../../services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { timer } from '../../../services/stopwatch';
import { PersonalHistorikkItem, Personal } from '../../../models/personal';
import { Gruppe } from '../../../models/grupper';
import { Historie } from '../../../models/historie';
import { Verv } from '../../../models/verv';

import { Constants, EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-add-gruppehistorikk',
    templateUrl: './add-gruppehistorikk.component.html',
    styleUrls: ['./add-gruppehistorikk.component.scss']
})
export class AddGruppehistorikkComponent implements OnInit {

    sessionKey = SessionConstants.AdvancedSearchG;

    constructor(
        private location: Location,
    ) { }

    ngOnInit() { }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
