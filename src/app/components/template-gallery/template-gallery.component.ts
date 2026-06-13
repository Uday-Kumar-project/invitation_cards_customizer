import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { TemplateEngineService, WeddingTemplate } from '../../services/template-engine.service';

@Component({
  selector: 'app-template-gallery',
  standalone: true,
  imports: [CommonModule, MatChipsModule, MatCardModule, MatButtonModule],
  templateUrl: './template-gallery.component.html',
  styleUrl: './template-gallery.component.scss'
})
export class TemplateGalleryComponent implements OnInit {
  templates: WeddingTemplate[] = [];
  filteredTemplates: WeddingTemplate[] = [];

  constructor(
    private templateService: TemplateEngineService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.templates = this.templateService.getTemplates();
    this.filteredTemplates = [...this.templates];
  }

  onCategoryChange(category: string | undefined): void {
    const selected = category || 'All';
    if (selected === 'All') {
      this.filteredTemplates = [...this.templates];
    } else {
      this.filteredTemplates = this.templates.filter(
        t => t.category === selected
      );
    }
  }

  customizeTemplate(templateId: string): void {
    this.router.navigate(['/editor', templateId]);
  }

  getNamesForTemplate(template: WeddingTemplate): string {
    const bride = template.layers.find(l => l.id === 'brideName')?.text || 'Bride';
    const groom = template.layers.find(l => l.id === 'groomName')?.text || 'Groom';
    const divider = template.layers.find(l => l.id === 'ampersand')?.text || '&';
    
    if (divider === '&' || divider === 'and') {
      return `${bride} ${divider} ${groom}`;
    }
    return `${bride} & ${groom}`;
  }

  getEventDateForTemplate(template: WeddingTemplate): string {
    return template.layers.find(l => l.id === 'eventDate')?.text || 'OCTOBER 24, 2026';
  }
}
