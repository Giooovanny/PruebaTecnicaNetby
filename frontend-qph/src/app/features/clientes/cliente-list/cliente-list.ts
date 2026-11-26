import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { ClienteService } from '../../../core/services/cliente';
import { ClienteResponseDTO } from '../../../shared/models/cliente.model';
import { getClienteErrorMessage } from '../cliente-error-message';

@Component({
  selector: 'app-cliente-list',
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    DatePipe,
    TableModule,
    TagModule,
    ToastModule,
    TooltipModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './cliente-list.html',
  styleUrl: './cliente-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ClienteListComponent {
  private readonly clienteService = inject(ClienteService);
  private readonly router = inject(Router);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);

  readonly clientes = signal<ClienteResponseDTO[]>([]);
  readonly loading = signal(false);
  readonly totalRecords = signal(0);
  readonly first = signal(0);
  readonly rows = signal(10);
  readonly sortField = signal('id');
  readonly sortOrder = signal(1);

  loadClientes(event?: TableLazyLoadEvent): void {
    const rows = Math.max(1, event?.rows ?? this.rows());
    const first = Math.max(0, event?.first ?? this.first());
    const eventSortField = Array.isArray(event?.sortField)
      ? event.sortField[0]
      : event?.sortField;
    const sortField = typeof eventSortField === 'string' && eventSortField
      ? eventSortField
      : this.sortField();
    const sortOrder = event?.sortOrder === -1 ? -1 : event?.sortOrder === 1 ? 1 : this.sortOrder();

    this.first.set(first);
    this.rows.set(rows);
    this.sortField.set(sortField);
    this.sortOrder.set(sortOrder);
    this.loading.set(true);
    this.clienteService.getAll(
      Math.floor(first / rows),
      rows,
      `${sortField},${sortOrder === 1 ? 'asc' : 'desc'}`
    ).subscribe({
      next: page => {
        this.totalRecords.set(page.totalElements);

        if (page.content.length === 0 && page.totalElements > 0 && first >= page.totalElements) {
          this.first.set(Math.max(0, first - rows));
          this.loadClientes();
          return;
        }

        this.clientes.set(page.content);
        this.loading.set(false);
      },
      error: error => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: getClienteErrorMessage(error, 'No se pudieron cargar los clientes')
        });
        this.loading.set(false);
      }
    });
  }

  goToCreate(): void {
    void this.router.navigate(['/clientes/new']);
  }

  goToEdit(id: number): void {
    void this.router.navigate(['/clientes/edit', id]);
  }

  goToProducts(): void {
    void this.router.navigate(['/products']);
  }

  confirmDelete(cliente: ClienteResponseDTO): void {
    this.confirmationService.confirm({
      message: `¿Estás seguro de eliminar a "${cliente.nombre}"?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.deleteCliente(cliente.id)
    });
  }

  getStatusSeverity(activo: boolean | null): 'success' | 'danger' | 'warn' {
    if (activo === true) {
      return 'success';
    }
    return activo === false ? 'danger' : 'warn';
  }

  getStatusLabel(activo: boolean | null): string {
    if (activo === true) {
      return 'Activo';
    }
    return activo === false ? 'Inactivo' : 'Sin definir';
  }

  private deleteCliente(id: number): void {
    this.clienteService.delete(id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Cliente eliminado correctamente'
        });
        this.loadClientes();
      },
      error: error => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: getClienteErrorMessage(error, 'No se pudo eliminar el cliente')
        });
      }
    });
  }
}
