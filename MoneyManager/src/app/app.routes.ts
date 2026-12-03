import { Routes } from '@angular/router';
import { RegistrationComponent } from '../components/registration.component/registration.component';
import { ProfileComponent } from '../components/profile.component/profile.component';
import { LoginComponent } from '../components/login.component/login.component';
import { LogoutComponent } from '../components/logout.component/logout.component';
import { NotfoundComponent } from '../components/notfound.component/notfound.component';

export const routes: Routes = [
    {path: 'registration', component: RegistrationComponent},
    {path: 'profile', component: ProfileComponent},
    {path: 'login', component: LoginComponent},
    {path: 'logout', component: LogoutComponent},
    {path: '', redirectTo: '/home', pathMatch: 'full'},
    {path: '**', component: NotfoundComponent}
];
