package com.planificador.service;

import com.planificador.model.Note;
import com.planificador.repository.NoteRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NoteService {

    private final NoteRepository noteRepository;

    public NoteService(NoteRepository noteRepository) {
        this.noteRepository = noteRepository;
    }

    public List<Note> findAll() {
        return noteRepository.findAllByOrderByCreatedAtDesc();
    }

    public Note findById(Long id) {
        return noteRepository.findById(id).orElse(null);
    }

    public Note create(String title, String content) {
        Note note = new Note();
        note.setTitle(title != null ? title : "");
        note.setContent(content != null ? content : "");
        return noteRepository.save(note);
    }

    public Note update(Long id, String title, String content) {
        Note note = noteRepository.findById(id).orElse(null);
        if (note == null) return null;
        if (title != null) note.setTitle(title);
        if (content != null) note.setContent(content);
        return noteRepository.save(note);
    }

    public boolean delete(Long id) {
        if (!noteRepository.existsById(id)) return false;
        noteRepository.deleteById(id);
        return true;
    }
}
