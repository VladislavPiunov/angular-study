import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Character, CharacterPage } from '../models/character';
import { Observable } from 'rxjs';

@Service()
export class CharacterApi {
  private http = inject(HttpClient);
  private readonly baseUrl = 'https://rickandmortyapi.com/api/character';

  /** Список персонажей с поиском по имени и пагинацией */
  getCharacters(name: string, page: number): Observable<CharacterPage> {
    let params = new HttpParams().set('page', page);
    if (name) {
      params = params.set('name', name);
    }
    return this.http.get<CharacterPage>(this.baseUrl, { params });
  }

  /** Один персонаж по id */
  getCharacter(id: number): Observable<Character> {
    return this.http.get<Character>(`${this.baseUrl}/${id}`);
  }
}