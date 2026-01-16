export interface Catalogos {
  env : string;
  Id: number;
  Description: string;
  UnidadesOrganizativas: string | undefined;
}

export interface CatalogosFilter{
  UnidadesOrganizativas: string | undefined;
}