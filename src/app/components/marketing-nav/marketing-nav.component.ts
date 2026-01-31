import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-marketing-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './marketing-nav.component.html',
  styleUrls: ['./marketing-nav.component.css']
})
export class MarketingNavComponent {}
