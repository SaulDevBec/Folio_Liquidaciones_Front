export interface UserData {
  status: number;
  code: number;
  data: DetailUser;
  token: string;
  message: string;
  twoFactor: boolean;
}

export interface DetailUser {
  idUsuario: string;
  password: null;
  nombre: null;
  email: string;
  idEstatus: number;
  idUnidadOrganizativa: string;
  unidadesOrganizativas: string;
  idPatio: number;
  idPatios: number;
  idJerarquia: number;
  idRol: number;
  idEmpleado: number;
  usuarioSAP: string;
  fechaIngreso: Date;
  usuarioIngreso: string;
  fechaUModificacion: Date;
  usuarioUModificacion: null;
  fechaBaja: Date;
  usuarioBaja: null;
  caducidadPassword: number;
  fechaCaducidadPassword: Date;
  observaciones: string;
  employeeHierarchy: EmployeeHierarchy;
  role: Role;
  employee: Employee;
  employeeAccess: EmployeeAccess[];
  TwoFactor: boolean;
}

export interface Employee {
  idEmpleado: number;
  nombreAlias: string;
  idTipoEmpleado: number;
  idEstatus: number;
  idUbicacionFisica: number;
  idSociedad: number;
  idUnidadOrganizativa: number;
  idArea: number;
  idDepto: number;
  idCategoria: number;
  idCategoriaIMSS: number;
  idJerarquia: number;
  idCircuito: number;
  aplicaIMSS: number;
  observaciones: null;
  fechaIngreso: Date;
  usuarioIngreso: string;
  fechaUModificacion: Date;
  usuarioUModificacion: string;
  fechaBaja: Date;
  usuarioBaja: null;
  idRegistroPatronal: number;
  diasAcumulados: number;
  idFuenteReclutamiento: number;
  tipoConductor: null;
  ceco: string;
  vacante: number;
  personal: number;
  acreedor: number;
  ordenInterna: number;
  employeePersonalDataDto: EmployeePersonalDataDto;
  area: Area;
}

export interface Area {
  idArea: number;
  descripcion: string;
  idEstatus: number;
  usuarioIngreso: string;
  fechaIngreso: Date;
  usuarioBaja: string;
  fechaBaja: Date;
  idSigein: string;
}

export interface EmployeePersonalDataDto {
  idEmpleado: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: Date;
  lugarNacimiento: string;
  direccion: string;
  colonia: string;
  cp: number;
  telFijo1: string;
  telFijo2: string;
  telMovil1: null;
  telMovil2: null;
  telExtension: null;
  telTracusa: null;
  idMunicipio: number;
  idEstado: number;
  idPais: number;
  sexo: string;
  estadoCivil: string;
  nombreConyugue: null;
  nombrePadre: null;
  nombreMadre: null;
  cantidadHijos: number;
  numDependientes: number;
  nivelEscolar: string;
  estadoSalud: string;
  grupoSanguineo: null;
  tallaCamisa: string;
  tallaCalzado: number;
  email: string;
  foto: string;
}

export interface EmployeeAccess {
  idUsuario: null;
  idAcceso: number;
  descripcion: string;
  objeto: string;
  progVersion: ProgVersion;
}

export interface ProgVersion {
  idProg: number;
  guid: null;
  nombre: string;
  version: null;
}

export interface EmployeeHierarchy {
  idJerarquia: number;
  descripcion: string;
  idTipoEmpleado: number;
}

export interface Role {
  idRol: number;
  descripcion: string;
  fechaIngreso: Date;
  usuarioIngreso: string;
}
