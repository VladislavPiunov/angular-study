import { Component, OnInit, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { skip, debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';
import { EpisodeApi } from '../../core/services/episode-api';
import { Episode, EpisodePage } from '../../core/models/episode';

@Component({
  selector: 'app-episode-search',
  imports: [ReactiveFormsModule],
  templateUrl: './episode-search.html',
  styleUrl: './episode-search.scss',
})
export class EpisodeSearch implements OnInit {
  private api = inject(EpisodeApi);
  private destroyRef = inject(DestroyRef);

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly episodes = signal<Episode[]>([]);
  readonly loading = signal(false);
  readonly searched = signal(false); 

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(
        skip(2),                
        debounceTime(300),      
        distinctUntilChanged(), 
        switchMap((query) => {
          this.loading.set(true);
          return this.api.searchEpisodes(query).pipe(
            catchError(() =>
              of<EpisodePage>({
                info: { count: 0, pages: 0, next: null, prev: null },
                results: [],
              })
            )
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((page) => {
        this.loading.set(false);
        this.searched.set(true);
        this.episodes.set(page.results);
      });
  }
}