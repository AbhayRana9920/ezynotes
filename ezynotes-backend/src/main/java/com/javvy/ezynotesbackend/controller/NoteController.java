package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import com.javvy.ezynotesbackend.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @GetMapping
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam("file") MultipartFile file) {
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        return new ResponseEntity<>(noteService.createNote(noteUploadDto, file), HttpStatus.CREATED);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/download/{fileName:.+}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();
        }
    }
} 