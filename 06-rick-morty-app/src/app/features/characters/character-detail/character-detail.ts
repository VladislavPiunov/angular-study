import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CharacterApi } from '../../../core/services/character-api';
import { Character } from '../../../core/models/character';
import { map, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';

@Component({
  imports: [],
  selector: 'app-character-detail',
  styleUrl: './character-detail.scss',
  templateUrl: './character-detail.html',
})
export class CharacterDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(CharacterApi);
  private destroyRef = inject(DestroyRef);

  private location = inject(Location);
  private router = inject(Router);

  readonly character = signal<Character | null>(null);
  readonly notFound = signal(false);  

  goBack(): void {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/characters']);
    }
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        switchMap((id) => this.api.getCharacter(id)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (character) => this.character.set(character),
        error: () => this.notFound.set(true),
      });
  }
}