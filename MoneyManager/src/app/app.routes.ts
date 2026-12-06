import { Routes } from '@angular/router';
import { ProfileComponent } from '../components/profile.component/profile.component';
import { LogoutComponent } from '../components/logout.component/logout.component';
import { NotfoundComponent } from '../components/notfound.component/notfound.component';
import { RegistrationloginComponent } from '../components/registrationlogin.component/registrationlogin.component';

export const routes: Routes = [
    {path: 'registrationlogin', component: RegistrationloginComponent},
    {path: 'profile', component: ProfileComponent},
    {path: 'logout', component: LogoutComponent},
    {path: '', redirectTo: '/registrationlogin', pathMatch: 'full'},
    {path: '**', component: NotfoundComponent}
];
