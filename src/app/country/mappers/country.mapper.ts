import type { Country } from '../interfaces/country.interface';
import type { RESTCountry } from '../interfaces/rest-countries.interface';

export class CountryMapper {
  // static RestCountry => Country
  static mapRestCountryToCountry(restCountry: RESTCountry): Country {
    return {
      capital: restCountry.capitals?.[0]?.name ?? 'No Capital',
      cca2: restCountry.codes.alpha_3 ?? 'No Alpha-3 Code',
      flag: restCountry.flag.emoji ?? 'No Flag Color',
      flagSvg: restCountry.flag.url_svg ?? 'No Flag SVG',
      name: restCountry.names.translations['spa'].common ?? 'No Spanish Name',
      population: restCountry.population,

      region: restCountry.region,
      subRegion: restCountry.subregion,
    };
  }

  // static RestCountry[] => Country[]
  static mapRestCountryArrayToCountryArray(
    restCountries: RESTCountry[]
  ): Country[] {
    return restCountries.map(this.mapRestCountryToCountry);
  }
}
