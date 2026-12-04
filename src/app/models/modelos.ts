/** Modelos de datos de CuentaClara (Parte A, Unidad 4). */
export interface Miembro {
  id: string;
  nombre: string;
}

export interface Grupo {
  id: string;
  nombre: string;
  miembros: Miembro[];
}

/** Un movimiento puede ser un gasto compartido o un pago entre integrantes (pagos: Parte B). */
export interface Movimiento {
  id: string;
  grupoId: string;
  tipo: 'gasto' | 'pago';
  descripcion: string;
  monto: number;
  /** Id del integrante que pagó (en un pago, quien paga la deuda). */
  pagadoPor: string;
  /** Gasto: integrantes que se reparten el monto. Pago: un solo receptor. */
  participantes: string[];
  fecha: string; // ISO 8601
}
