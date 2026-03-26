package com.planificador.service;

import com.planificador.dto.DocumentoArchivoResponse;
import com.planificador.model.DocumentoArchivo;
import com.planificador.repository.DocumentoArchivoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Set;

@Service
public class DocumentoArchivoService {

    private static final Set<String> TIPOS_PERMITIDOS = Set.of(
        "application/pdf",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    private static final Set<String> MODULOS_PERMITIDOS = Set.of("ESTUDIO", "FINANZAS");

    private final DocumentoArchivoRepository documentoArchivoRepository;

    public DocumentoArchivoService(DocumentoArchivoRepository documentoArchivoRepository) {
        this.documentoArchivoRepository = documentoArchivoRepository;
    }

    @Transactional(readOnly = true)
    public List<DocumentoArchivoResponse> findAll(String modulo) {
        String moduloNormalizado = normalizeModulo(modulo);
        if (moduloNormalizado == null) return List.of();
        return documentoArchivoRepository.findByModuloOrderByCreatedAtDesc(moduloNormalizado)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public DocumentoArchivoResponse findById(Long id) {
        DocumentoArchivo doc = documentoArchivoRepository.findById(id).orElse(null);
        return doc != null ? toResponse(doc) : null;
    }

    @Transactional(readOnly = true)
    public DocumentoArchivo findEntityById(Long id) {
        return documentoArchivoRepository.findById(id).orElse(null);
    }

    @Transactional
    public DocumentoArchivoResponse upload(MultipartFile file, String modulo) throws IOException {
        if (file == null || file.isEmpty()) return null;
        String moduloNormalizado = normalizeModulo(modulo);
        if (moduloNormalizado == null) return null;

        String contentType = file.getContentType();
        if (contentType == null || !TIPOS_PERMITIDOS.contains(contentType)) return null;

        DocumentoArchivo doc = new DocumentoArchivo();
        doc.setNombreOriginal(sanitizeFileName(file.getOriginalFilename()));
        doc.setContentType(contentType);
        doc.setTamanoBytes(file.getSize());
        doc.setModulo(moduloNormalizado);
        doc.setContenido(file.getBytes());

        DocumentoArchivo saved = documentoArchivoRepository.save(doc);
        return toResponse(saved);
    }

    private DocumentoArchivoResponse toResponse(DocumentoArchivo doc) {
        DocumentoArchivoResponse response = new DocumentoArchivoResponse();
        response.setId(doc.getId());
        response.setNombreOriginal(doc.getNombreOriginal());
        response.setContentType(doc.getContentType());
        response.setTamanoBytes(doc.getTamanoBytes());
        response.setModulo(doc.getModulo());
        response.setCreatedAt(doc.getCreatedAt());
        return response;
    }

    private String sanitizeFileName(String originalName) {
        if (originalName == null || originalName.isBlank()) return "archivo";
        return originalName.replace("\\", "_").replace("/", "_");
    }

    private String normalizeModulo(String modulo) {
        if (modulo == null || modulo.isBlank()) return null;
        String normalized = modulo.trim().toUpperCase();
        return MODULOS_PERMITIDOS.contains(normalized) ? normalized : null;
    }
}
