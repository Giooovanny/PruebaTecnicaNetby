package com.example.demo.service;

import com.example.demo.dto.ClienteRequestDTO;
import com.example.demo.dto.ClienteResponseDTO;
import com.example.demo.entity.Cliente;
import com.example.demo.exception.DuplicateEmailException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ClienteServiceImpl implements ClienteService {

    private final ClienteRepository repository;

    @Override
    @Transactional(readOnly = true)
    public Page<ClienteResponseDTO> findAll(Pageable pageable) {
        return repository.findAll(pageable)
                .map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ClienteResponseDTO findById(Long id) {
        return toResponse(findEntityById(id));
    }

    @Override
    @Transactional
    public ClienteResponseDTO create(ClienteRequestDTO request) {
        String email = normalizeEmail(request.getEmail());
        if (repository.existsByEmail(email)) {
            throw new DuplicateEmailException(email);
        }

        Cliente cliente = Cliente.builder()
                .nombre(request.getNombre().trim())
                .email(email)
                .telefono(normalizeOptional(request.getTelefono()))
                .activo(request.getActivo() == null ? true : request.getActivo())
                .build();

        return toResponse(repository.save(cliente));
    }

    @Override
    @Transactional
    public ClienteResponseDTO update(Long id, ClienteRequestDTO request) {
        Cliente cliente = findEntityById(id);
        String email = normalizeEmail(request.getEmail());

        if (repository.existsByEmailAndIdNot(email, id)) {
            throw new DuplicateEmailException(email);
        }

        cliente.setNombre(request.getNombre().trim());
        cliente.setEmail(email);
        cliente.setTelefono(normalizeOptional(request.getTelefono()));
        if (request.getActivo() != null) {
            cliente.setActivo(request.getActivo());
        }

        return toResponse(repository.save(cliente));
    }

    @Override
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Cliente no encontrado con id: " + id);
        }
        repository.deleteById(id);
    }

    private Cliente findEntityById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Cliente no encontrado con id: " + id));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private String normalizeOptional(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private ClienteResponseDTO toResponse(Cliente cliente) {
        return ClienteResponseDTO.builder()
                .id(cliente.getId())
                .nombre(cliente.getNombre())
                .email(cliente.getEmail())
                .telefono(cliente.getTelefono())
                .activo(cliente.getActivo())
                .fechaRegistro(cliente.getFechaRegistro())
                .build();
    }
}
