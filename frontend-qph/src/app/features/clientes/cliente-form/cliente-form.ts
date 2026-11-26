import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ClienteService } from '../../../core/services/cliente';
import { ClienteRequestDTO } from '../../../shared/models/cliente.model';
import { getClienteErrorMessage } from '../cliente-error-message';

@Component({
  selector: 'app-cliente-form',
  imports: [ButtonModule, InputTextModule, ReactiveFormsModule, ToastModule],
  providers: [MessageService],
  templateUrl: './cliente-form.html',
  styleUrl: './cliente-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ClienteFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly clienteService = inject(ClienteService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly messageService = inject(MessageService);

  readonly form = this.formBuilder.group({
    nombre: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.minLength(3)
    ]),
    email: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.email
    ]),
    telefono: this.formBuilder.nonNullable.control(''),
    activo: this.formBuilder.control<boolean | null>(true)
  });
  readonly editingId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly submitting = signal(false);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam === null) {
      return;
    }

    const id = Number(idParam);
    if (!Number.isSafeInteger(id) || id <= 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'El identificador del cliente no es válido'
      });
      void this.router.navigate(['/clientes']);
      return;
    }

    this.editingId.set(id);
    this.loadCliente(id);
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const cliente: ClienteRequestDTO = this.form.getRawValue();
    const id = this.editingId();
    this.submitting.set(true);

    const request = id === null
      ? this.clienteService.create(cliente)
      : this.clienteService.update(id, cliente);

    request.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: id === null ? 'Cliente creado correctamente' : 'Cliente actualizado correctamente'
        });
        window.setTimeout(() => void this.router.navigate(['/clientes']), 1000);
      },
      error: error => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: getClienteErrorMessage(error, 'No se pudo guardar el cliente')
        });
        this.submitting.set(false);
      }
    });
  }

  goBack(): void {
    void this.router.navigate(['/clientes']);
  }

  private loadCliente(id: number): void {
    this.loading.set(true);
    this.clienteService.getById(id).subscribe({
      next: cliente => {
        this.form.patchValue({
          nombre: cliente.nombre,
          email: cliente.email,
          telefono: cliente.telefono ?? '',
          activo: cliente.activo
        });
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        const detail = error.status === 404
          ? 'No existe un cliente con ese identificador'
          : getClienteErrorMessage(error, 'No se pudo cargar el cliente');
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
        this.loading.set(false);
      }
    });
  }
}
