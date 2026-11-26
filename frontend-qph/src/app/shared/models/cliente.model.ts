export interface ClienteRequestDTO {
  nombre: string;
  email: string;
  telefono: string;
  activo: boolean | null;
}

export interface ClienteResponseDTO {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  activo: boolean | null;
  fechaRegistro: string | null;
}
