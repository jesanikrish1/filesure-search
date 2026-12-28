import csv from './companies.csv?raw';
import { readCompanies } from './csv';
export type { Company } from './csv';
export const companies = readCompanies(csv);
