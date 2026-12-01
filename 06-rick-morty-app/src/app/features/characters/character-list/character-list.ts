import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, catchError, combineLatest, debounceTime, distinctUntilChanged, of, startWith, switchMap, tap } from 'rxjs';
import { Character, CharacterPage } from '../../../core/models/character';
import { CharacterApi } from '../../../core/services/character-api';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

const EMPTY_PAGE: CharacterPage = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-character-list',
  styleUrl: './character-list.scss',
  templateUrl: './character-list.html',
})
export class CharacterList implements OnInit {
  private api = inject(CharacterApi);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly characters = signal<Character[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  private page$ = new BehaviorSubject<number>(1);

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const initialQuery = params.get('name') ?? '';
    const initialPage = Number(params.get('page')) || 1;

    this.searchControl.setValue(initialQuery, { emitEvent: false });
    this.page$.next(initialPage);

    const query$ = this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.page$.next(1)),
      startWith(initialQuery)
    );

    combineLatest([query$, this.page$.pipe(distinctUntilChanged())])
      .pipe(
        switchMap(([query, page]) => {
          this.syncUrl(query, page);
          this.loading.set(true);
          this.currentPage.set(page);
          return this.api
            .getCharacters(query, page)
            .pipe(catchError(() => of(EMPTY_PAGE)));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((page) => {
        this.loading.set(false);
        this.characters.set(page.results);
        this.totalPages.set(Math.max(page.info.pages, 1));
      });
  }

  private syncUrl(query: string, page: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { name: query || null, page: page > 1 ? page : null },
      replaceUrl: true,
    });
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.page$.next(this.currentPage() + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.page$.next(this.currentPage() - 1);
    }
  }
}