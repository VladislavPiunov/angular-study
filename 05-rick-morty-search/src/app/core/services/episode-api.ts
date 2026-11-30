import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EpisodePage } from '../models/episode';

@Injectable({ providedIn: 'root' })
export class EpisodeApi {
  private http = inject(HttpClient);
  private readonly baseUrl = 'https://rickandmortyapi.com/api';

  searchEpisodes(name: string): Observable<EpisodePage> {
    const params = new HttpParams().set('name', name);
    return this.http.get<EpisodePage>(`${this.baseUrl}/episode`, { params });
  }
}