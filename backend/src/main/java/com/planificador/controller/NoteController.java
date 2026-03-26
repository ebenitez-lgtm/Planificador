package com.planificador.controller;

import com.planificador.dto.NoteRequest;
import com.planificador.model.Note;
import com.planificador.service.NoteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notas")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping
    public List<Note> list() {
        return noteService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Note> get(@PathVariable Long id) {
        Note note = noteService.findById(id);
        return note != null ? ResponseEntity.ok(note) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Note> create(@RequestBody NoteRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Note note = noteService.create(request.getTitle(), request.getContent());
        return ResponseEntity.status(201).body(note);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> update(@PathVariable Long id, @RequestBody NoteRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Note note = noteService.update(id, request.getTitle(), request.getContent());
        return note != null ? ResponseEntity.ok(note) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return noteService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
