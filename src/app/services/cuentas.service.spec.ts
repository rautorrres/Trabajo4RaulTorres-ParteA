import { TestBed } from '@angular/core/testing';
import { CuentasService, YO } from './cuentas.service';

describe('CuentasService', () => {
  let servicio: CuentasService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(CuentasService);
  });

  it('crea un grupo con "Yo" y sin integrantes repetidos', () => {
    const g = servicio.crearGrupo('Casa', ['Camila', ' camila ', 'Diego', '']);
    expect(g.miembros.map((m) => m.nombre)).toEqual(['Yo', 'Camila', 'Diego']);
    expect(servicio.grupoActivo()?.id).toBe(g.id);
  });

  it('reparte un gasto en partes iguales y calcula el saldo', () => {
    const g = servicio.crearGrupo('Casa', ['Camila', 'Diego']);
    servicio.agregarGasto({ descripcion: 'Super', monto: 30000, pagadoPor: YO, participantes: g.miembros.map((m) => m.id) });
    expect(servicio.saldoNeto()).toBe(20000);
    expect(servicio.saldos().map((s) => s.saldo)).toEqual([20000, -10000, -10000]);
  });

  it('los saldos siempre suman cero, incluso con montos que no se dividen exacto', () => {
    const g = servicio.crearGrupo('Casa', ['Camila', 'Diego']);
    servicio.agregarGasto({ descripcion: 'Pan', monto: 1000, pagadoPor: g.miembros[1].id, participantes: g.miembros.map((m) => m.id) });
    expect(servicio.saldos().reduce((t, s) => t + s.saldo, 0)).toBe(0);
  });

  it('el ejemplo deja el saldo esperado', () => {
    servicio.cargarEjemplo();
    expect(servicio.grupoActivo()?.nombre).toBe('Casa Los Aromos');
    expect(servicio.saldoNeto()).toBe(6075);
  });

  it('guarda y recupera los datos del almacenamiento local', () => {
    servicio.crearGrupo('Viaje', ['Ana']);
    TestBed.flushEffects();
    const crudo = localStorage.getItem('cuentaclara.v1');
    expect(crudo).toContain('Viaje');
  });
});
