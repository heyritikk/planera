import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MarketingNavComponent } from '../marketing-nav/marketing-nav.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MarketingNavComponent],
  templateUrl: './contact-page.component.html',
  styleUrls: ['./contact-page.component.css']
})
export class ContactPageComponent {
  name = '';
  email = '';
  message = '';
  submitted = false;

  onSubmit(): void {
    this.submitted = true;
    this.name = '';
    this.email = '';
    this.message = '';
  }
}
