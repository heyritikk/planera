import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MarketingNavComponent } from '../marketing-nav/marketing-nav.component';

@Component({
  selector: 'app-demo-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MarketingNavComponent],
  templateUrl: './demo-page.component.html',
  styleUrls: ['./demo-page.component.css']
})
export class DemoPageComponent {}
