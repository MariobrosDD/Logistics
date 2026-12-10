import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TrackingView } from '@logistics/shared';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TrackingApi {
  private readonly http = inject(HttpClient);

  get(token: string): Observable<TrackingView> {
    return this.http.get<TrackingView>(
      `/api/tracking/${encodeURIComponent(token)}`,
    );
  }
}
