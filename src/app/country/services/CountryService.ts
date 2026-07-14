import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { map, Observable, catchError, throwError, delay, of, tap } from 'rxjs';
import { CountryMapper } from '../mappers/country.mapper';
import type { Country } from '../interfaces/country.interface';
import { RESTCountry, RESTCountryResponse } from '../interfaces/rest-countries.interface';
import { Region } from '../interfaces/region.type';

const API_URL = 'https://api.restcountries.com/countries/v5';
const API_TOKEN = 'YOUR_TOKEN_HERE'; // Replace with your actual
const headers = {
  Authorization: `Bearer ${API_TOKEN}`,
};

@Injectable({
  providedIn: 'root',
})
export class CountryService {
  private http = inject(HttpClient);

  private queryCacheCapital = new Map<string, Country[]>();
  private queryCacheCountry = new Map<string, Country[]>();
  private queryCacheRegion = new Map<Region, Country[]>();

  searchByCapital(query: string): Observable<Country[]> {
    query = query.toLowerCase();

    if (this.queryCacheCapital.has(query)) {
      return of(this.queryCacheCapital.get(query) ?? []);
    }

    return this.http.get<RESTCountryResponse>(`${API_URL}?q=${query}`,
      {
        headers: headers,
      }
    ).pipe(
      map((resp) => CountryMapper.mapRestCountryArrayToCountryArray(resp.data.objects)),
      tap((countries) => this.queryCacheCapital.set(query, countries)),
      catchError((error) => {
        console.log('Error fetching ', error);

        return throwError(
          () => new Error(`No se pudo obtener países con ese query ${query}`)
        );
      })
    );
  }

  searchByCountry(query: string) {
    const url = `${API_URL}?q=${query}`;

    query = query.toLowerCase();

    if (this.queryCacheCountry.has(query)) {
      return of(this.queryCacheCountry.get(query) ?? []);
    }

    return this.http.get<RESTCountryResponse>(url,
      {
        headers: headers,
      }
    ).pipe(
      map((resp) => CountryMapper.mapRestCountryArrayToCountryArray(resp.data.objects)),
      tap((countries) => this.queryCacheCountry.set(query, countries)),
      delay(2000),
      catchError((error) => {
        console.log('Error fetching ', error);

        return throwError(
          () => new Error(`No se pudo obtener países con ese query ${query}`)
        );
      })
    );
  }

  searchCountryByAlphaCode(code: string) {
    const url = `${API_URL}/codes.alpha_3/${code}`;

    return this.http.get<RESTCountryResponse>(url,
      {
        headers: headers,
      }
    ).pipe(
      map((resp) => CountryMapper.mapRestCountryArrayToCountryArray(resp.data.objects)),
      map((countries) => countries.at(0)),
      catchError((error) => {
        console.log('Error fetching ', error);

        return throwError(
          () => new Error(`No se pudo obtener países con ese código ${code}`)
        );
      })
    );
  }

  searchByRegion(region: Region) {
    const url = `${API_URL}?region=${region}&limit=10`;

    if (this.queryCacheRegion.has(region)) {
      return of(this.queryCacheRegion.get(region) ?? []);
    }

    return this.http.get<RESTCountryResponse>(url,
      {
        headers: headers,
      }
    ).pipe(
      map((resp) => CountryMapper.mapRestCountryArrayToCountryArray(resp.data.objects)),
      tap((countries) => this.queryCacheRegion.set(region, countries)),
      catchError((error) => {
        console.log('Error fetching ', error);

        return throwError(
          () => new Error(`No se pudo obtener países con esa región ${region}`)
        );
      })
    );
  }
}
