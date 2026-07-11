import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { map, Observable, catchError, throwError, delay } from 'rxjs';
import { CountryMapper } from '../mappers/country.mapper';
import type { Country } from '../interfaces/country.interface';
import { RESTCountry, RESTCountryResponse } from '../interfaces/rest-countries.interface';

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

  searchByCapital(query: string): Observable<Country[]> {
    query = query.toLowerCase();

    return this.http.get<RESTCountryResponse>(`${API_URL}?q=${query}`,
      {
        headers: headers,
      }
    ).pipe(
      map((resp) => CountryMapper.mapRestCountryArrayToCountryArray(resp.data.objects)),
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

    return this.http.get<RESTCountryResponse>(url,
      {
        headers: headers,
      }
    ).pipe(
      map((resp) => CountryMapper.mapRestCountryArrayToCountryArray(resp.data.objects)),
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
}
