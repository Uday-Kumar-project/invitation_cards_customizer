import { Routes } from '@angular/router';
import { TemplateGalleryComponent } from './components/template-gallery/template-gallery.component';
import { EditorComponent } from './components/editor/editor.component';
import { LoginComponent } from './components/login/login.component';

export const routes: Routes = [
  { path: '', redirectTo: 'templates', pathMatch: 'full' },
  { path: 'templates', component: TemplateGalleryComponent },
  { path: 'editor/:templateId', component: EditorComponent },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: 'templates' }
];

