import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LogoutComponent } from '../shared/components/logout/logout.component';
import { RolesComponent } from '../admin/roles/roles.component';
import { UsersComponent } from '../admin/users/users.component';
import { DashboardComponent } from '../shared/components/dashboard/dashboard.component';
import { DemoPage1Component } from '../shared/components/demo-page1/demo-page1.component';
import { DemoPage2Component } from '../shared/components/demo-page2/demo-page2.component';

const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'roles', component: RolesComponent },
  { path: 'users', component: UsersComponent },
  { path: 'demo1', component: DemoPage1Component },
  { path: 'demo2', component: DemoPage2Component },
  { path: 'logout', component: LogoutComponent }
  // ...
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }
