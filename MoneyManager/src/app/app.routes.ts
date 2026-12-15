import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthService } from './services/auth.service';
import { ProfileComponent } from '../components/profile.component/profile.component';
import { LogoutComponent } from '../components/logout.component/logout.component';
import { NotfoundComponent } from '../components/notfound.component/notfound.component';
import { RegistrationloginComponent } from '../components/registrationlogin.component/registrationlogin.component';
import { DashboardComponent } from '../components/dashboard.component/dashboard.component';
import { Categ } from '../components/categ/categ';
import { CategoryformComponent } from '../components/categoryform.component/categoryform.component';
import { Transaction } from '../components/transaction/transaction';
import { TransactionformComponent } from '../components/transactionform.component/transactionform.component';
import { WalletsComponent } from '../components/wallets.component/wallets.component';
import { Calendar } from '../components/calendar/calendar';
import { TransferComponent } from '../components/transfer.component/transfer.component';
import { Charts } from '../components/chart/chart';
import { Recurring } from '../components/recurring/recurring';
import { RecurringForm } from '../components/recurringform.component/recurringform.component';


//Redirecteli a usert, ha megpróbál megnyitni egy olyan oldalt, amihez nem rendelkezik jogosultsággal.
const redirectLoggedInUser: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    return authService.hasToken() ? router.createUrlTree(['/profile']) : true;
}; //JAVÍTÁS ALATT

export const routes: Routes = [
    {path: 'registrationlogin', component: RegistrationloginComponent, canActivate: [redirectLoggedInUser]},
    {path: 'profile', component: ProfileComponent},
    {path: 'wallets', component: WalletsComponent},
    {path: 'dashboard', component: DashboardComponent},
    {path: 'statistics', component: Charts},
    {path: 'transfer', component: TransferComponent},
    {path: 'logout', component: LogoutComponent},
    {path: '', redirectTo: '/registrationlogin', pathMatch: 'full'},
    {path: 'categ',
        children: [
            { 'path': '', component: Categ},
            { 'path': 'new', component: CategoryformComponent},
            { 'path': 'edit/:id', component: CategoryformComponent}
        ]
    },
    {path: 'transactions',
        children: [
            { 'path': '', component: Transaction},
            { 'path': 'new', component: TransactionformComponent},
            { 'path': 'edit/:id', component: TransactionformComponent}
        ]
    },
    {path: 'recurring',
        children: [
            { 'path': '', component: Recurring},
            { 'path': 'new', component: RecurringForm},
            { 'path': 'edit/:id', component: RecurringForm}
        ]
    },
    {path: 'calendar', component: Calendar},
    {path: '**', component: NotfoundComponent}
];
