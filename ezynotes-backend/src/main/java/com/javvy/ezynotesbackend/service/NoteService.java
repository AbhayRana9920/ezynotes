package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();
    List<NoteDto> getNotesBySubjectId(Long subjectId);
    NoteDto getNoteById(Long id);
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    void deleteNote(Long id);
} 