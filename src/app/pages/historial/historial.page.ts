import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { cartOutline, swapHorizontalOutline } from 'ionicons/icons';
import { IonContent, IonSegment, IonSegmentButton, IonLabel, IonList, IonItem, IonIcon, IonNote } from '@ionic/angular/standalone';
import { CuentasService } from '../../services/cuentas.service';
import { ClpPipe } from '../../pipes-clp';

type Filtro = 'todos' | 'gasto' | 'pago';

@Component({
  selector: 'app-historial',
  imports: [IonContent, IonSegment, IonSegmentButton, IonLabel, IonList, IonItem, IonIcon, IonNote, DatePipe, ClpPipe],
  templateUrl: './historial.page.html',
})
export class HistorialPage {
  readonly cuentas = inject(CuentasService);
  readonly filtro = signal<Filtro>('todos');
  readonly lista = computed(() => {
    const f = this.filtro();
    return this.cuentas.movimientos().filter((m) => f === 'todos' || m.tipo === f);
  });

  constructor() {
    addIcons({ cartOutline, swapHorizontalOutline });
  }

  cambiar(valor: unknown): void {
    if (valor === 'todos' || valor === 'gasto' || valor === 'pago') this.filtro.set(valor);
  }
}
