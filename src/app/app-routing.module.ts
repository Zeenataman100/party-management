import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AuthGuard } from './core/guards/auth.guard';
import { LoginComponent } from './core/features/auth/login/login.component';
import { PartyListComponent } from './core/features/parties/party-list/party-list.component';
import { PartyFormComponent } from './core/features/parties/party-form/party-form.component';
import { PartyViewComponent } from './core/features/parties/party-view/party-view.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'parties', pathMatch: 'full' },
      { path: 'parties', component: PartyListComponent },
      { path: 'parties/new', component: PartyFormComponent },
      { path: 'parties/:id', component: PartyViewComponent },
      { path: 'parties/:id/edit', component: PartyFormComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
