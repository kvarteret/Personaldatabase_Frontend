import { environment } from '../environments/environment';

export class Constants {
    static DeployVersion = '1.0.2';

    static Admin = 'Administrator';
    static Gruppeadmin = 'Gruppeadministrator';
    static Tilskuer = 'Tilskuer';
    static Frivillig = 'Frivillig';
    static ThumbTimerBuffer = 900;
    static ThumbTimerDelay = 1200;

    //static BaseUrl = 'https://api.kvarteret.no/api/';
     //static BaseUrl = 'http://localhost:53149/api/';

     static BaseUrl = environment.baseUrl;


}

export class SessionConstants {
    static LoggedInUser = 'LoggedInUser';

    // Selected entities and entity lists
    static SelectedPerson = 'PersonSelected';
    static AllPersonnel = 'PersonellAll';
    static SelectedGroup = 'GroupSelected';
    static AllGroups = 'GroupsAll';
    static SelectedCourse = 'CourseSelected';
    static AllCourses = 'CoursesAll';
    static SelectedUser = 'UserSelected';
    static AllUsers = 'UsersAll';
    static SelectedPosition = 'PositionSelected';
    static AllPositions = 'PositionsAll';
    static SelectedGroupHistory = 'GroupHistorySelected';
    static AllGroupHistories = 'GroupHistoriesAll';
    static SelectedContact = 'ContactSelected';
    static AllContacts = 'ContactsAll';
    static SelectedInternalCard = 'InternalCardSelected';
    static AllInternalCard = 'InternalCardAll';
    static SelectedTransferHistory = 'TransferHistorySelected';
    static AllPersonHistories = 'PersonalHistoryAll';
    static AllAssociatedGroups = 'GroupsAssociatedAll';

    // Tab indices
    static TabEditPersonnel = 'TabEditPersonnel';
    static TabGroupView = 'TabGroupView';

    // Advanced search constants
    static AdvancedSearchP = 'AdvancedSearchP';
    static AdvancedSearchG = 'AdvancedSearchG';
    static AdvancedSearchC = 'AdvancedSearchC';
    static SearchPersonnelP = 'SearchPersonnelP';
    static SearchPersonnelG = 'SearchPersonnelG';
    static SearchPersonnelC = 'SearchPersonnelC';
}

export class EntityNameConstants {
    static Profile = 'Profilen';
    static User = 'Brukeren';
    static Person = 'Personen';
    static Group = 'Gruppen';
    static Course = 'Kurset';
    static Position = 'Vervet';
    static History = 'Historikken';
    static Contact = 'P�r�rende';
    static InternalCard = 'Internkortet';
    static File = 'Filen';
}

export class LocalStorageConstants {
    static AccessToken = 'AccessToken';
    static RefreshToken = 'RefreshToken';
    static Expiration = 'Expiration';
    static CurrentUser = 'CurrentUser';
}

export class AuthFeedbackConstants {
    static InvalidSession = 'Bruker�kten er ikke lenger gyldig.';
    static AccessDenied = 'Du har ikke tilgang til denne siden.';
}

export class RouteConstants {
    static Login = 'login';
    static PasswordReset = 'reset-passord';
    static AccessDenied = 'ingen-tilgang';
    static RedirectToEditPerson = 'redirecting';

    static Frame = 'frame';
    static Home = 'hjem';

    static Personnel = 'personer';
    static NewPerson = 'ny-person';
    static EditPerson = 'endre-person';
    static NewContact = 'ny-kontakt';
    static EditContact = 'endre-kontakt';
    static NewInternalCard = 'nytt-internkort';
    static EditInternalCard = 'endre-internkort';
    static NewPersonHistory = 'ny-personhistorie';
    static EditPersonHistory = 'endre-personhistorie';

    static Groups = 'grupper';
    static GroupView = 'gruppeoversikt';
    static NewGroup = 'ny-gruppe';
    static EditGroup = 'endre-gruppe';
    static GroupConnections = 'gruppekoblinger';
    static AddGroupHistory = 'ny-gruppehistorie';
    static EditGroupHistory = 'endre-gruppehistorie';

    static Courses = 'kurs';
    static CourseView = 'kursoversikt';
    static NewCourse = 'nytt-kurs';
    static EditCourse = 'endre-kurs';
    static AddCourseHistory = 'ny-kurshistorie';
    static EditCourseHistory = 'endre-kurshistorie';
    static SemesterTransfer = 'semesteroverforing';

    static NewPosition = 'nytt-verv';
    static EditPosition = 'endre-verv';

    static Users = 'brukere';
    static UserView = 'brukeroversikt';
    static Profile = 'profil';
    static AddUser = 'ny-bruker';
    static EditUser = 'endre-bruker';
    static EditUserRestrictions = 'endre-brukerrolle';
}
