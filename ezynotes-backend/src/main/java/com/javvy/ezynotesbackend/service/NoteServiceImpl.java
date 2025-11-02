package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import com.javvy.ezynotesbackend.model.Note;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.NoteRepository;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    public List<NoteDto> getAllNotes() {
        return noteRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<NoteDto> getNotesBySubjectId(Long subjectId) {
        return noteRepository.findBySubjectId(subjectId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public NoteDto getNoteById(Long id) {
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        return convertToDto(note);
    }

    @Override
    public NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file) {
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + noteUploadDto.getSubjectId()));

        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + noteUploadDto.getSubjectId()));

        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the file
        deleteFileFromUrl(note.getFileUrl());
        
        noteRepository.deleteById(id);
    }

    private NoteDto convertToDto(Note note) {
        return new NoteDto(
                note.getId(),
                note.getUnitName(),
                note.getFileUrl(),
                note.getUploadedAt(),
                note.getSubject().getId(),
                note.getSubject().getName()
        );
    }

    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    private void deleteFileFromUrl(String fileUrl) {
        try {
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
} 