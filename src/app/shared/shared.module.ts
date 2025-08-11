import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgModule } from '@angular/core';
import { HeaderComponent } from './components/header/header.component';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LogoutComponent } from './components/logout/logout.component';
import { MatSortModule } from '@angular/material/sort';
import { DemoPage1Component } from './components/demo-page1/demo-page1.component';
import { DemoPage2Component } from './components/demo-page2/demo-page2.component';
import { InputTrimDirective } from './directives/input-trim.directive';
import { AlertComponent } from './components/alert/alert.component';
import { LoaderComponent } from './components/loader/loader.component';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    // BrowserModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule,
    MatCardModule,
    RouterModule,
    MatTableModule,
    MatDialogModule,
    MatFormFieldModule,
    MatCheckboxModule,
    MatDividerModule,
    MatSelectModule,
    MatPaginatorModule,
    MatSnackBarModule,
    MatSortModule,
    MatProgressSpinnerModule,
  ],
  exports: [
    ReactiveFormsModule,
    // BrowserModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    HeaderComponent,
    MatGridListModule,
    MatCardModule,
    RouterModule,
    MatTableModule,
    MatDialogModule,
    MatInputModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatDividerModule,
    MatSelectModule,
    MatPaginatorModule,
    MatTabsModule,
    MatSnackBarModule,
    MatSortModule,
    InputTrimDirective,
    MatProgressSpinnerModule,
    HeaderComponent,
    LogoutComponent,
    DemoPage1Component,
    DemoPage2Component,
    InputTrimDirective,
    AlertComponent,
    LoaderComponent
  ],
  declarations: [
    HeaderComponent,
    LogoutComponent,
    DemoPage1Component,
    DemoPage2Component,
    InputTrimDirective,
    AlertComponent,
    LoaderComponent,
    PageNotFoundComponent
  ]
})
export class SharedModule { }
