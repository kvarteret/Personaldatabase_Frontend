export class AvansertSok {
  fodselFor: string;
  fodselEtter: string;
  /**
   * Will be string in the angular form, but will be converted to number before sending to the server in personal.service.ts
   */
  pingvinPoengUnder: number | string;
  pingvinPoengOver: number | string;
  inkluderGrupper: SokeListe;
  inkluderNaavaerendeGrupper: SokeListe;
  inkluderKurs: SokeListe;
  ekskluderGrupper: SokeListe;
  ekskluderNaavaerendeGrupper: SokeListe;
  ekskluderKurs: SokeListe;

  // Utility
  sessionKey: string;

  constructor() {
    this.fodselFor = new Date().toISOString().slice(0, 10);
    this.fodselEtter = "1900-01-01";
    this.inkluderGrupper = new SokeListe();
    this.inkluderNaavaerendeGrupper = new SokeListe();
    this.ekskluderGrupper = new SokeListe();
    this.ekskluderNaavaerendeGrupper = new SokeListe();
    this.inkluderKurs = new SokeListe();
    this.ekskluderKurs = new SokeListe();
  }
}

export class SokeListe {
  ids: number[];
  conjunction: boolean;

  constructor() {
    this.ids = [];
    this.conjunction = false;
  }
}
