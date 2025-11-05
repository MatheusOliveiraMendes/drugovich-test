export type ClientStatus = "Ativo" | "Inativo" | "Active" | "Inactive";

export interface Client {
    id?: number;
    name: string;
    cnpj: string;
    status: ClientStatus;
}
