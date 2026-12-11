import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthService } from './services/auth.service';
import { ProfileComponent } from '../components/profile.component/profile.component';
import { LogoutComponent } from '../components/logout.component/logout.component';
import { NotfoundComponent } from '../components/notfound.component/notfound.component';
import { RegistrationloginComponent } from '../components/registrationlogin.component/registrationlogin.component';
import { DashboardComponent } from '../components/dashboard.component/dashboard.component';


//Redirecteli a usert, ha megpróbál megnyitni egy olyan oldalt, amihez nem rendelkezik jogosultsággal.
const redirectLoggedInUser: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    return authService.hasToken() ? router.createUrlTree(['/profile']) : true;
}; //JAVÍTÁS ALATT

export const routes: Routes = [
    {path: 'registrationlogin', component: RegistrationloginComponent, canActivate: [redirectLoggedInUser]},
    {path: 'profile', component: ProfileComponent},
    {path: 'dashboard', component: DashboardComponent},
    {path: 'logout', component: LogoutComponent},
    {path: '', redirectTo: '/registrationlogin', pathMatch: 'full'},
    {path: '**', component: NotfoundComponent}
];
