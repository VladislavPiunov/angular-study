import { Routes } from '@angular/router';
import { EpisodeSearch } from './features/episode-search/episode-search';

export const routes: Routes = [
    { path: 'episodes', component: EpisodeSearch },
    { path: '', redirectTo: 'episodes', pathMatch: 'full' },
];
