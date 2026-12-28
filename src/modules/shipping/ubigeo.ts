import data from "./ubigeo.json";

/** Departamento → provincia → distritos (INEI 2025). */
export const UBIGEO: Record<string, Record<string, string[]>> = data;
export const DEPARTMENTS = Object.keys(UBIGEO);
export const provincesOf = (department: string) => Object.keys(Object.hasOwn(UBIGEO, department) ? UBIGEO[department] : {});
export const districtsOf = (department: string, province: string) =>
  provincesOf(department).includes(province) ? UBIGEO[department][province] : [];
