import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ClienteService } from './cliente';
import { ClienteRequestDTO, ClienteResponseDTO } from '../../shared/models/cliente.model';
import { PageResponse } from '../../shared/models/page-response.model';

describe('ClienteService', () => {
  let service: ClienteService;
  let httpTestingController: HttpTestingController;

  const apiUrl = 'http://localhost:8081/api/clientes';
  const clienteRequest: ClienteRequestDTO = {
    nombre: 'Ana Pérez',
    email: 'ana@example.com',
    telefono: '555123456',
    activo: true
  };
  const clienteResponse: ClienteResponseDTO = {
    id: 1,
    ...clienteRequest,
    fechaRegistro: '2026-01-15T10:30:00'
  };
  const clientePage: PageResponse<ClienteResponseDTO> = {
    content: [clienteResponse],
    totalElements: 1,
    totalPages: 1,
    size: 10,
    number: 0
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ClienteService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads the requested page with its sort order', () => {
    service.getAll().subscribe(clientes => {
      expect(clientes).toEqual(clientePage);
    });

    const request = httpTestingController.expectOne(
      request => request.url === apiUrl
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('10');
    expect(request.request.params.get('sort')).toBe('id,asc');
    request.flush(clientePage);
  });

  it('supports custom page, size, and sorting parameters', () => {
    service.getAll(2, 5, 'nombre,desc').subscribe();

    const request = httpTestingController.expectOne(
      request => request.url === apiUrl
    );
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('size')).toBe('5');
    expect(request.request.params.get('sort')).toBe('nombre,desc');
    request.flush({ ...clientePage, size: 5, number: 2 });
  });

  it('gets one client by id', () => {
    service.getById(1).subscribe(cliente => {
      expect(cliente).toEqual(clienteResponse);
    });

    const request = httpTestingController.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('GET');
    request.flush(clienteResponse);
  });

  it('creates a client with the request DTO', () => {
    service.create(clienteRequest).subscribe(cliente => {
      expect(cliente).toEqual(clienteResponse);
    });

    const request = httpTestingController.expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(clienteRequest);
    request.flush(clienteResponse, { status: 201, statusText: 'Created' });
  });

  it('updates a client with the request DTO', () => {
    service.update(1, clienteRequest).subscribe(cliente => {
      expect(cliente).toEqual(clienteResponse);
    });

    const request = httpTestingController.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(clienteRequest);
    request.flush(clienteResponse);
  });

  it('deletes a client', () => {
    service.delete(1).subscribe();

    const request = httpTestingController.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
