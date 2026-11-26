package com.example.demo.service;

import com.example.demo.dto.ClienteRequestDTO;
import com.example.demo.dto.ClienteResponseDTO;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ClienteService {
    Page<ClienteResponseDTO> findAll(Pageable pageable);
    ClienteResponseDTO findById(Long id);
    ClienteResponseDTO create(ClienteRequestDTO request);
    ClienteResponseDTO update(Long id, ClienteRequestDTO request);
    void delete(Long id);
}
