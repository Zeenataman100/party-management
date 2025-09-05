import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { Party } from '../models/party.model';

@Injectable({ providedIn: 'root' })
export class PartyService {
  private base = `${environment.apiBase}party/`;

  constructor(private http: HttpClient) {}

  list(page = 1, page_size = 10, search?: string): Observable<any> {
    let params = new HttpParams().set('page', page.toString()).set('page_size', page_size.toString());
    if (search) params = params.set('search', search);
    return this.http.get<any>(this.base, { params });
  }

  getById(id: number): Observable<any> {
    const params = new HttpParams().set('id', id.toString());
    return this.http.get<any>(this.base, { params });
  }

  create(p: Party): Observable<any> {
    const fd = this.toFormData(p);
    return this.http.post<any>(this.base, fd);
  }

  update(id: number, p: Party): Observable<any> {
    const fd = this.toFormData(p);
    // many APIs expect ?id= for update
    return this.http.put<any>(`${this.base}?id=${id}`, fd);
  }

  delete(id: number): Observable<any> {
    const params = new HttpParams().set('id', id.toString());
    return this.http.delete<any>(this.base, { params });
  }

  private toFormData(p: Party): FormData {
    const fd = new FormData();
    Object.keys(p).forEach(k => {
      const v = (p as any)[k];
      if (v === undefined || v === null) return;
      if (Array.isArray(v) || typeof v === 'object') {
        fd.append(k, JSON.stringify(v));
      } else {
        fd.append(k, String(v));
      }
    });
    return fd;
  }
}
