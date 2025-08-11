import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { CommonService } from '../../../core/common.service';

@Component({
  selector: 'app-logout',
  templateUrl: './logout.component.html',
  styleUrl: './logout.component.scss'
})
export class LogoutComponent implements OnInit {
  constructor(
    private cookieService: CookieService,
    private router: Router,
    public commonService: CommonService
  ) {

  }
  ngOnInit(): void {
    this.commonService.routes = [];
    this.cookieService.deleteAll('/');

    this.router.navigate([`/auth`]);
  }

}
