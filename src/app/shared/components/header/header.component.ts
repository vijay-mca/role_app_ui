import { Component, OnInit } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { CommonService } from '../../../core/common.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  constructor(
    private cookieService: CookieService,
    public commonService: CommonService
  ) { }

  async ngOnInit(): Promise<void>{
    // Initialization logic for the header component can go here
    if (this.cookieService.get('X-AUTH')) {
      await this.commonService.getUserModules();
    }
  }
}
