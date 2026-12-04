import { Injectable, computed, effect, signal } from '@angular/core';
import { Grupo, Miembro, Movimiento } from '../models/modelos';

const CLAVE = 'cuentaclara.v1';
export const YO = 'yo';

function nuevoId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Estado de la aplicación: grupos, integrantes y gastos.
 * Usa señales de Angular y se guarda en el almacenamiento local del dispositivo
 * (la base de datos local definitiva se incorpora en la Parte B).
 */
@Injectable({ providedIn: 'root' })
export class CuentasService {
  private readonly _grupos = signal<Grupo[]>([]);
  private readonly _movimientos = signal<Movimiento[]>([]);
  private readonly _activoId = signal<string | null>(null);

  readonly grupos = this._grupos.asReadonly();

  readonly grupoActivo = computed<Grupo | null>(
    () => this._grupos().find((g) => g.id === this._activoId()) ?? null,
  );

  /** Movimientos del grupo activo, del más reciente al más antiguo. */
  readonly movimientos = computed<Movimiento[]>(() =>
    this._movimientos()
      .filter((m) => m.grupoId === this._activoId())
      .sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );

  /** Saldo por integrante del grupo activo: positivo = le deben, negativo = debe. */
  readonly saldos = computed<{ miembro: Miembro; saldo: number }[]>(() => {
    const grupo = this.grupoActivo();
    if (!grupo) return [];
    const mapa = new Map<string, number>(grupo.miembros.map((m) => [m.id, 0]));
    for (const mov of this.movimientos()) {
      if (mov.tipo === 'gasto') {
        mapa.set(mov.pagadoPor, (mapa.get(mov.pagadoPor) ?? 0) + mov.monto);
        this.repartir(mov.monto, mov.participantes).forEach((parte, id) =>
          mapa.set(id, (mapa.get(id) ?? 0) - parte),
        );
      } else {
        // pago: quien paga reduce su deuda y el receptor reduce lo que le deben
        mapa.set(mov.pagadoPor, (mapa.get(mov.pagadoPor) ?? 0) + mov.monto);
        for (const rec of mov.participantes) mapa.set(rec, (mapa.get(rec) ?? 0) - mov.monto);
      }
    }
    return grupo.miembros.map((miembro) => ({ miembro, saldo: mapa.get(miembro.id) ?? 0 }));
  });

  /** Saldo neto de la persona usuaria en el grupo activo. */
  readonly saldoNeto = computed<number>(
    () => this.saldos().find((s) => s.miembro.id === YO)?.saldo ?? 0,
  );

  constructor() {
    this.cargar();
    effect(() => this.guardar());
  }

  /** Reparte el monto en partes enteras; el resto se asigna de a $1 a los primeros. */
  private repartir(monto: number, ids: string[]): Map<string, number> {
    const partes = new Map<string, number>();
    if (ids.length === 0) return partes;
    const base = Math.floor(monto / ids.length);
    let resto = monto - base * ids.length;
    for (const id of ids) {
      partes.set(id, base + (resto > 0 ? 1 : 0));
      if (resto > 0) resto--;
    }
    return partes;
  }

  nombreDe(id: string): string {
    return this.grupoActivo()?.miembros.find((m) => m.id === id)?.nombre ?? 'Alguien';
  }

  crearGrupo(nombre: string, nombresMiembros: string[]): Grupo {
    const vistos = new Set<string>(['yo']);
    const otros: Miembro[] = [];
    for (const n of nombresMiembros.map((x) => x.trim()).filter((x) => x.length > 0)) {
      if (vistos.has(n.toLowerCase())) continue;
      vistos.add(n.toLowerCase());
      otros.push({ id: nuevoId(), nombre: n });
    }
    const grupo: Grupo = {
      id: nuevoId(),
      nombre: nombre.trim(),
      miembros: [{ id: YO, nombre: 'Yo' }, ...otros.slice(0, 9)],
    };
    this._grupos.update((g) => [...g, grupo]);
    this._activoId.set(grupo.id);
    return grupo;
  }

  seleccionarGrupo(id: string): void {
    if (this._grupos().some((g) => g.id === id)) this._activoId.set(id);
  }

  agregarGasto(datos: { descripcion: string; monto: number; pagadoPor: string; participantes: string[] }): void {
    const grupo = this.grupoActivo();
    if (!grupo) return;
    this._movimientos.update((lista) => [
      ...lista,
      {
        id: nuevoId(),
        grupoId: grupo.id,
        tipo: 'gasto',
        descripcion: datos.descripcion.trim(),
        monto: Math.round(datos.monto),
        pagadoPor: datos.pagadoPor,
        participantes: datos.participantes,
        fecha: new Date().toISOString(),
      },
    ]);
  }

  /** Crea un grupo de ejemplo con gastos y un pago para probar la aplicación. */
  cargarEjemplo(): void {
    const g = this.crearGrupo('Casa Los Aromos', ['Camila', 'Diego', 'Valentina']);
    const [yo, camila, diego, vale] = g.miembros.map((m) => m.id);
    const todos = [yo, camila, diego, vale];
    const dia = (atras: number) => new Date(Date.now() - atras * 86_400_000).toISOString();
    const base = { grupoId: g.id };
    this._movimientos.update((l) => [
      ...l,
      { ...base, id: nuevoId(), tipo: 'gasto', descripcion: 'Supermercado', monto: 42000, pagadoPor: yo, participantes: todos, fecha: dia(6) },
      { ...base, id: nuevoId(), tipo: 'gasto', descripcion: 'Cuenta de la luz', monto: 36500, pagadoPor: camila, participantes: todos, fecha: dia(4) },
      { ...base, id: nuevoId(), tipo: 'gasto', descripcion: 'Pizza del viernes', monto: 18900, pagadoPor: diego, participantes: [yo, diego, vale], fecha: dia(2) },
      { ...base, id: nuevoId(), tipo: 'pago', descripcion: 'Pago de Valentina', monto: 10000, pagadoPor: vale, participantes: [yo], fecha: dia(1) },
    ]);
  }

  private cargar(): void {
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (!crudo) return;
      const datos = JSON.parse(crudo);
      this._grupos.set(Array.isArray(datos.grupos) ? datos.grupos : []);
      this._movimientos.set(Array.isArray(datos.movimientos) ? datos.movimientos : []);
      this._activoId.set(typeof datos.activoId === 'string' ? datos.activoId : null);
    } catch {
      /* datos dañados o almacenamiento no disponible: se parte vacío */
    }
  }

  private guardar(): void {
    const datos = { grupos: this._grupos(), movimientos: this._movimientos(), activoId: this._activoId() };
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
      /* sin almacenamiento: la sesión sigue funcionando en memoria */
    }
  }
}
