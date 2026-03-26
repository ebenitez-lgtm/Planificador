package com.planificador.controller;

import com.planificador.dto.DocumentoArchivoResponse;
import com.planificador.model.DocumentoArchivo;
import com.planificador.service.DocumentoArchivoService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/documentos")
public class DocumentoArchivoController {

    private final DocumentoArchivoService documentoArchivoService;

    public DocumentoArchivoController(DocumentoArchivoService documentoArchivoService) {
        this.documentoArchivoService = documentoArchivoService;
    }

    @GetMapping
    public List<DocumentoArchivoResponse> list(@RequestParam("modulo") String modulo) {
        return documentoArchivoService.findAll(modulo);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DocumentoArchivoResponse> get(@PathVariable Long id) {
        DocumentoArchivoResponse doc = documentoArchivoService.findById(id);
        return doc != null ? ResponseEntity.ok(doc) : ResponseEntity.notFound().build();
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentoArchivoResponse> upload(
        @RequestParam("file") MultipartFile file,
        @RequestParam("modulo") String modulo
    ) {
        try {
            DocumentoArchivoResponse doc = documentoArchivoService.upload(file, modulo);
            return doc != null ? ResponseEntity.status(201).body(doc) : ResponseEntity.badRequest().build();
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}/content")
    public ResponseEntity<byte[]> content(@PathVariable Long id) {
        DocumentoArchivo doc = documentoArchivoService.findEntityById(id);
        if (doc == null) return ResponseEntity.notFound().build();

        String contentType = doc.getContentType();
        boolean isPdf = "application/pdf".equals(contentType);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(contentType));
        headers.setContentDisposition(ContentDisposition.builder(isPdf ? "inline" : "attachment")
            .filename(doc.getNombreOriginal())
            .build());

        return ResponseEntity.ok()
            .headers(headers)
            .body(doc.getContenido());
    }
}
