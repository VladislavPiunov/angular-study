import { Routes } from '@angular/router';
import { CharacterList } from './features/characters/character-list/character-list';
import { CharacterDetail } from './features/characters/character-detail/character-detail';

export const routes: Routes = [
  { path: 'characters', component: CharacterList }, 
  { path: 'characters/:id', component: CharacterDetail }, 
  { path: '', redirectTo: 'characters', pathMatch: 'full' },
];
