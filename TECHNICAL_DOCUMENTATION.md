# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture with clear separation of concerns:
- RESTful API for data exchange
- Clean component structure
- Database relationships
- File storage system

---

## Architecture Overview

### System Architecture Diagram

```
┌────────────────┐     ┌─────────────────┐     ┌──────────────┐
│                │     │                 │     │              │
│  React         │ ◄─► │  Spring Boot    │ ◄─► │  PostgreSQL  │
│  Frontend      │     │  Backend API    │     │  Database    │
│                │     │                 │     │              │
└────────────────┘     └─────────────────┘     └──────────────┘
        ▲                      ▲
        │                      │
        ▼                      ▼
┌────────────────┐     ┌─────────────────┐
│                │     │                 │
│   Browser      │     │   File System   │
│   (Client)     │     │   (PDFs)        │
│                │     │                 │
└────────────────┘     └─────────────────┘
```

### Project Directory Structure

```
ezynotes/
├── ezynotes-backend/            # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/javvy/ezynotesbackend/
│   │   │   │       ├── config/             # Configuration classes
│   │   │   │       ├── controller/         # REST endpoints
│   │   │   │       ├── dto/                # Data Transfer Objects
│   │   │   │       ├── model/              # Entity models
│   │   │   │       ├── repository/         # Data access layer
│   │   │   │       ├── service/            # Business logic
│   │   │   │       └── EzynotesBackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuration
│   │   └── test/                           # Unit tests
│   └── pom.xml                             # Maven dependencies
│
├── ezynotes-frontend/           # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service calls
│   │   ├── App.jsx              # Main React component
│   │   └── main.jsx             # Entry point
│   ├── index.html               # HTML template
│   ├── package.json             # NPM dependencies
│   └── vite.config.js           # Vite configuration
│
├── uploads/                     # PDF storage directory
└── README.md                    # Project documentation
```

---

## Backend Implementation

### Models (Entities)

These Java classes directly map to database tables using JPA annotations.

#### Subject.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity                         // Marks this class as a JPA entity (maps to database table)
@Table(name = "subjects")       // Specifies the table name in database
@Data                           // Lombok: generates getters, setters, equals, hashCode methods
@NoArgsConstructor              // Lombok: generates a no-args constructor
@AllArgsConstructor             // Lombok: generates a constructor with all args
public class Subject {

    @Id                         // Marks this field as the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment strategy
    private Long id;            // Primary key field
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String name;        // Subject name (e.g., "DBMS")
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String semester;    // Semester info (e.g., "Semester 3")
    
    @CreationTimestamp          // Automatically sets timestamp on creation
    @Column(updatable = false)  // This field cannot be updated once set
    private LocalDateTime createdAt;  // When the subject was created
    
    @OneToMany(                 // One subject can have many notes
        mappedBy = "subject",   // The field in Note class that owns the relationship
        cascade = CascadeType.ALL,  // Operations cascade to related notes
        orphanRemoval = true    // Remove notes when subject is deleted
    )
    private List<Note> notes;   // Collection of related notes
}
```

#### Note.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity                         // Marks this class as a JPA entity
@Table(name = "notes")          // Table name in database
@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // Lombok: no-args constructor
@AllArgsConstructor             // Lombok: all-args constructor
public class Note {

    @Id                         // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    @Column(nullable = false)   // NOT NULL constraint
    private String unitName;    // Name of unit/topic (e.g., "Unit 4: Normalization")
    
    @Column(nullable = false)   // NOT NULL constraint
    private String fileUrl;     // URL to download the PDF file
    
    @CreationTimestamp          // Auto-set timestamp on creation
    @Column(updatable = false)  // Cannot be updated
    private LocalDateTime uploadedAt;  // When the note was uploaded
    
    @ManyToOne(fetch = FetchType.LAZY)  // Many notes belong to one subject
    @JoinColumn(
        name = "subject_id",    // Foreign key column name
        nullable = false        // NOT NULL constraint
    )
    private Subject subject;    // Reference to the parent subject
}
```

### Data Transfer Objects (DTOs)

DTOs transfer data between the controller and service layers, preventing exposure of internal entity details.

#### SubjectDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // No-args constructor
@AllArgsConstructor             // All-args constructor
public class SubjectDto {
    private Long id;            // Subject ID
    private String name;        // Subject name
    private String semester;    // Semester info
    private LocalDateTime createdAt;  // Creation timestamp
}
```

#### NoteDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;            // Note ID
    private String unitName;    // Unit/topic name
    private String fileUrl;     // URL to download the PDF
    private LocalDateTime uploadedAt;  // Upload timestamp
    private Long subjectId;     // ID of parent subject
    private String subjectName; // Name of parent subject
}
```

#### NoteUploadDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteUploadDto {
    private String unitName;    // Unit/topic name
    private Long subjectId;     // ID of parent subject
    
    // Note: The actual file is not included here as it's 
    // transferred via multipart/form-data and handled separately
}
```

### Repositories

Repositories provide database access using Spring Data JPA.

#### SubjectRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // Marks this as a Spring Repository component
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    // JpaRepository provides CRUD methods automatically:
    // - findAll()
    // - findById()
    // - save()
    // - deleteById()
    // etc.
}
```

#### NoteRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // Custom query method: automatically implemented by Spring Data
    // Finds all notes related to a specific subject ID
    List<Note> findBySubjectId(Long subjectId);
}
```

### Services

Services contain business logic and connect repositories to controllers.

#### SubjectService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;

import java.util.List;

public interface SubjectService {
    List<SubjectDto> getAllSubjects();        // Get all subjects
    SubjectDto getSubjectById(Long id);       // Get subject by ID
    SubjectDto createSubject(SubjectDto dto); // Create new subject
    SubjectDto updateSubject(Long id, SubjectDto dto);  // Update subject
    void deleteSubject(Long id);              // Delete subject
}
```

#### SubjectServiceImpl.java (Implementation)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service                // Marks this as a Spring Service component
@RequiredArgsConstructor  // Lombok: constructor for final fields
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;  // Dependency injection

    @Override
    public List<SubjectDto> getAllSubjects() {
        // Get all subjects from repository and convert to DTOs
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        // Find subject by ID or throw exception
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        // Convert to DTO
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        // Convert DTO to entity
        Subject subject = convertToEntity(subjectDto);
        // Save to database
        Subject savedSubject = subjectRepository.save(subject);
        // Return as DTO
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        // Find existing subject
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        // Update fields
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        // Save changes
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        // Check if subject exists
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        // Delete subject (and cascade to related notes due to entity relationship)
        subjectRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    // Helper method: Convert DTO to entity
    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
}
```

#### NoteService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();                   // Get all notes
    List<NoteDto> getNotesBySubjectId(Long subjectId);  // Get notes by subject
    NoteDto getNoteById(Long id);                  // Get note by ID
    
    // Create note with file upload
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update note with new file
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update only note metadata (no file change)
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    
    // Delete note
    void deleteNote(Long id);
}
```

#### NoteServiceImpl.java

```java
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
@RequiredArgsConstructor  // Constructor injection for final fields
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")  // From application.properties
    private String uploadDir;     // Directory where PDF files are saved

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
        // Find parent subject or throw exception
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Save the uploaded file
        String fileName = saveFile(file);
        
        // Generate download URL for the file
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Create new note entity
        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        // Save note to database
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Update note properties
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Update only metadata (not the file)
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        // Find note to get file URL
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the physical file
        deleteFileFromUrl(note.getFileUrl());
        
        // Delete database record
        noteRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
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

    // Helper method: Save uploaded file to disk
    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name to prevent collisions
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file to disk
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    // Helper method: Delete file from disk
    private void deleteFileFromUrl(String fileUrl) {
        try {
            // Extract filename from URL
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            // Find and delete file
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
}
```

### Controllers

Controllers expose REST endpoints for client interaction.

#### SubjectController.java

```java
package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController                 // Marks as REST controller (returns JSON)
@RequestMapping("/api/subjects") // Base URL path for all endpoints in this controller
@RequiredArgsConstructor        // Constructor injection for final fields
public class SubjectController {

    private final SubjectService subjectService;  // Service dependency

    @GetMapping                 // HTTP GET /api/subjects
    public ResponseEntity<List<SubjectDto>> getAllSubjects() {
        // Return 200 OK with subjects data
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")        // HTTP GET /api/subjects/{id}
    public ResponseEntity<SubjectDto> getSubjectById(@PathVariable Long id) {
        // @PathVariable extracts value from URL
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping                // HTTP POST /api/subjects
    public ResponseEntity<SubjectDto> createSubject(@RequestBody SubjectDto subjectDto) {
        // @RequestBody converts JSON to SubjectDto
        // Return 201 Created with the created subject
        return new ResponseEntity<>(subjectService.createSubject(subjectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")        // HTTP PUT /api/subjects/{id}
    public ResponseEntity<SubjectDto> updateSubject(
            @PathVariable Long id, 
            @RequestBody SubjectDto subjectDto) {
        // Return 200 OK with updated subject
        return ResponseEntity.ok(subjectService.updateSubject(id, subjectDto));
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/subjects/{id}
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        // Return 204 No Content (success with no body)
        return ResponseEntity.noContent().build();
    }
}
```

#### NoteController.java

```java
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

    @Value("${file.upload-dir}")  // Inject from application.properties
    private String uploadDir;     // Directory where files are stored

    @GetMapping                 // HTTP GET /api/notes
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")        // HTTP GET /api/notes/{id}
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")  // HTTP GET /api/notes/subject/{subjectId}
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    // Handle file upload with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)  // HTTP POST /api/notes
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,    // From form field
            @RequestParam("subjectId") Long subjectId,    // From form field
            @RequestParam("file") MultipartFile file) {   // File upload
        // Create DTO from form data
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        // Return 201 Created status
        return new ResponseEntity<>(
            noteService.createNote(noteUploadDto, file), 
            HttpStatus.CREATED
        );
    }

    // Update note (with optional file replacement)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        
        // If file provided, update with new file
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            // Otherwise just update metadata
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/notes/{id}
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    // File download endpoint
    @GetMapping("/download/{fileName:.+}")  // HTTP GET /api/notes/download/{fileName}
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            // Resolve file path
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            // Check if file exists
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)  // PDF content type
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                // Content-Disposition header for browser download
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);  // File content
            } else {
                return ResponseEntity.notFound().build();  // 404 if not found
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();    // 400 for bad request
        }
    }
}
```

### Configuration

Configuration classes for CORS, exception handling, etc.

#### WebConfig.java

```java
package com.javvy.ezynotesbackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration  // Marks as Spring configuration class
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Configure Cross-Origin Resource Sharing (CORS)
        registry.addMapping("/**")  // Apply to all paths
                .allowedOrigins("http://localhost:3000")  // Allow React dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Allowed HTTP methods
                .allowedHeaders("*")  // Allow all headers
                .allowCredentials(true);  // Allow credentials (cookies, etc.)
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose uploads directory as static resources
        registry.addResourceHandler("/uploads/**")  // URL path
                .addResourceLocations("file:uploads/");  // Physical location
    }
}
```

#### GlobalExceptionHandler.java

```java
package com.javvy.ezynotesbackend.config;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@ControllerAdvice  // Global exception handler for controllers
public class GlobalExceptionHandler {

    // Handle entity not found exceptions (404)
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEntityNotFoundException(EntityNotFoundException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.NOT_FOUND.value());
        errorResponse.put("error", "Not Found");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    // Handle file size limit exceeded (413)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        errorResponse.put("error", "Payload Too Large");
        errorResponse.put("message", "File size exceeds maximum limit (500MB)");
        
        return new ResponseEntity<>(errorResponse, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    // Handle all other exceptions (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        errorResponse.put("error", "Internal Server Error");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## Frontend Implementation

### Component Hierarchy

```
App (App.jsx)
├── Routes
│   ├── Home (pages/Home.jsx)
│   │   ├── Header
│   │   ├── Subject Grid
│   │   │   └── SubjectCard (components/SubjectCard.jsx)
│   │   │       └── NoteList (components/NoteList.jsx)
│   │   └── Footer
│   ├── AdminLogin (pages/admin/AdminLogin.jsx)
│   │   ├── Header
│   │   ├── Login Form
│   │   └── Footer
│   ├── AdminDashboard (pages/admin/AdminDashboard.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Dashboard Stats
│   │   └── Footer
│   ├── SubjectManagement (pages/admin/SubjectManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Subject Form
│   │   ├── Subjects Table
│   │   └── Footer
│   ├── NoteManagement (pages/admin/NoteManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Note Upload Form
│   │   ├── Notes Table
│   │   └── Footer
│   └── NotFound (pages/NotFound.jsx)
```

---

## Database Design

```
# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture with clear separation of concerns:
- RESTful API for data exchange
- Clean component structure
- Database relationships
- File storage system

---

## Architecture Overview

### System Architecture Diagram

```
┌────────────────┐     ┌─────────────────┐     ┌──────────────┐
│                │     │                 │     │              │
│  React         │ ◄─► │  Spring Boot    │ ◄─► │  PostgreSQL  │
│  Frontend      │     │  Backend API    │     │  Database    │
│                │     │                 │     │              │
└────────────────┘     └─────────────────┘     └──────────────┘
        ▲                      ▲
        │                      │
        ▼                      ▼
┌────────────────┐     ┌─────────────────┐
│                │     │                 │
│   Browser      │     │   File System   │
│   (Client)     │     │   (PDFs)        │
│                │     │                 │
└────────────────┘     └─────────────────┘
```

### Project Directory Structure

```
ezynotes/
├── ezynotes-backend/            # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/javvy/ezynotesbackend/
│   │   │   │       ├── config/             # Configuration classes
│   │   │   │       ├── controller/         # REST endpoints
│   │   │   │       ├── dto/                # Data Transfer Objects
│   │   │   │       ├── model/              # Entity models
│   │   │   │       ├── repository/         # Data access layer
│   │   │   │       ├── service/            # Business logic
│   │   │   │       └── EzynotesBackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuration
│   │   └── test/                           # Unit tests
│   └── pom.xml                             # Maven dependencies
│
├── ezynotes-frontend/           # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service calls
│   │   ├── App.jsx              # Main React component
│   │   └── main.jsx             # Entry point
│   ├── index.html               # HTML template
│   ├── package.json             # NPM dependencies
│   └── vite.config.js           # Vite configuration
│
├── uploads/                     # PDF storage directory
└── README.md                    # Project documentation
```

---

## Backend Implementation

### Models (Entities)

These Java classes directly map to database tables using JPA annotations.

#### Subject.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity                         // Marks this class as a JPA entity (maps to database table)
@Table(name = "subjects")       // Specifies the table name in database
@Data                           // Lombok: generates getters, setters, equals, hashCode methods
@NoArgsConstructor              // Lombok: generates a no-args constructor
@AllArgsConstructor             // Lombok: generates a constructor with all args
public class Subject {

    @Id                         // Marks this field as the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment strategy
    private Long id;            // Primary key field
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String name;        // Subject name (e.g., "DBMS")
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String semester;    // Semester info (e.g., "Semester 3")
    
    @CreationTimestamp          // Automatically sets timestamp on creation
    @Column(updatable = false)  // This field cannot be updated once set
    private LocalDateTime createdAt;  // When the subject was created
    
    @OneToMany(                 // One subject can have many notes
        mappedBy = "subject",   // The field in Note class that owns the relationship
        cascade = CascadeType.ALL,  // Operations cascade to related notes
        orphanRemoval = true    // Remove notes when subject is deleted
    )
    private List<Note> notes;   // Collection of related notes
}
```

#### Note.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity                         // Marks this class as a JPA entity
@Table(name = "notes")          // Table name in database
@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // Lombok: no-args constructor
@AllArgsConstructor             // Lombok: all-args constructor
public class Note {

    @Id                         // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    @Column(nullable = false)   // NOT NULL constraint
    private String unitName;    // Name of unit/topic (e.g., "Unit 4: Normalization")
    
    @Column(nullable = false)   // NOT NULL constraint
    private String fileUrl;     // URL to download the PDF file
    
    @CreationTimestamp          // Auto-set timestamp on creation
    @Column(updatable = false)  // Cannot be updated
    private LocalDateTime uploadedAt;  // When the note was uploaded
    
    @ManyToOne(fetch = FetchType.LAZY)  // Many notes belong to one subject
    @JoinColumn(
        name = "subject_id",    // Foreign key column name
        nullable = false        // NOT NULL constraint
    )
    private Subject subject;    // Reference to the parent subject
}
```

### Data Transfer Objects (DTOs)

DTOs transfer data between the controller and service layers, preventing exposure of internal entity details.

#### SubjectDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // No-args constructor
@AllArgsConstructor             // All-args constructor
public class SubjectDto {
    private Long id;            // Subject ID
    private String name;        // Subject name
    private String semester;    // Semester info
    private LocalDateTime createdAt;  // Creation timestamp
}
```

#### NoteDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;            // Note ID
    private String unitName;    // Unit/topic name
    private String fileUrl;     // URL to download the PDF
    private LocalDateTime uploadedAt;  // Upload timestamp
    private Long subjectId;     // ID of parent subject
    private String subjectName; // Name of parent subject
}
```

#### NoteUploadDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteUploadDto {
    private String unitName;    // Unit/topic name
    private Long subjectId;     // ID of parent subject
    
    // Note: The actual file is not included here as it's 
    // transferred via multipart/form-data and handled separately
}
```

### Repositories

Repositories provide database access using Spring Data JPA.

#### SubjectRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // Marks this as a Spring Repository component
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    // JpaRepository provides CRUD methods automatically:
    // - findAll()
    // - findById()
    // - save()
    // - deleteById()
    // etc.
}
```

#### NoteRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // Custom query method: automatically implemented by Spring Data
    // Finds all notes related to a specific subject ID
    List<Note> findBySubjectId(Long subjectId);
}
```

### Services

Services contain business logic and connect repositories to controllers.

#### SubjectService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;

import java.util.List;

public interface SubjectService {
    List<SubjectDto> getAllSubjects();        // Get all subjects
    SubjectDto getSubjectById(Long id);       // Get subject by ID
    SubjectDto createSubject(SubjectDto dto); // Create new subject
    SubjectDto updateSubject(Long id, SubjectDto dto);  // Update subject
    void deleteSubject(Long id);              // Delete subject
}
```

#### SubjectServiceImpl.java (Implementation)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service                // Marks this as a Spring Service component
@RequiredArgsConstructor  // Lombok: constructor for final fields
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;  // Dependency injection

    @Override
    public List<SubjectDto> getAllSubjects() {
        // Get all subjects from repository and convert to DTOs
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        // Find subject by ID or throw exception
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        // Convert to DTO
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        // Convert DTO to entity
        Subject subject = convertToEntity(subjectDto);
        // Save to database
        Subject savedSubject = subjectRepository.save(subject);
        // Return as DTO
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        // Find existing subject
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        // Update fields
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        // Save changes
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        // Check if subject exists
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        // Delete subject (and cascade to related notes due to entity relationship)
        subjectRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    // Helper method: Convert DTO to entity
    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
}
```

#### NoteService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();                   // Get all notes
    List<NoteDto> getNotesBySubjectId(Long subjectId);  // Get notes by subject
    NoteDto getNoteById(Long id);                  // Get note by ID
    
    // Create note with file upload
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update note with new file
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update only note metadata (no file change)
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    
    // Delete note
    void deleteNote(Long id);
}
```

#### NoteServiceImpl.java

```java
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
@RequiredArgsConstructor  // Constructor injection for final fields
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")  // From application.properties
    private String uploadDir;     // Directory where PDF files are saved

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
        // Find parent subject or throw exception
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Save the uploaded file
        String fileName = saveFile(file);
        
        // Generate download URL for the file
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Create new note entity
        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        // Save note to database
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Update note properties
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Update only metadata (not the file)
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        // Find note to get file URL
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the physical file
        deleteFileFromUrl(note.getFileUrl());
        
        // Delete database record
        noteRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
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

    // Helper method: Save uploaded file to disk
    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name to prevent collisions
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file to disk
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    // Helper method: Delete file from disk
    private void deleteFileFromUrl(String fileUrl) {
        try {
            // Extract filename from URL
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            // Find and delete file
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
}
```

### Controllers

Controllers expose REST endpoints for client interaction.

#### SubjectController.java

```java
package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController                 // Marks as REST controller (returns JSON)
@RequestMapping("/api/subjects") // Base URL path for all endpoints in this controller
@RequiredArgsConstructor        // Constructor injection for final fields
public class SubjectController {

    private final SubjectService subjectService;  // Service dependency

    @GetMapping                 // HTTP GET /api/subjects
    public ResponseEntity<List<SubjectDto>> getAllSubjects() {
        // Return 200 OK with subjects data
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")        // HTTP GET /api/subjects/{id}
    public ResponseEntity<SubjectDto> getSubjectById(@PathVariable Long id) {
        // @PathVariable extracts value from URL
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping                // HTTP POST /api/subjects
    public ResponseEntity<SubjectDto> createSubject(@RequestBody SubjectDto subjectDto) {
        // @RequestBody converts JSON to SubjectDto
        // Return 201 Created with the created subject
        return new ResponseEntity<>(subjectService.createSubject(subjectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")        // HTTP PUT /api/subjects/{id}
    public ResponseEntity<SubjectDto> updateSubject(
            @PathVariable Long id, 
            @RequestBody SubjectDto subjectDto) {
        // Return 200 OK with updated subject
        return ResponseEntity.ok(subjectService.updateSubject(id, subjectDto));
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/subjects/{id}
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        // Return 204 No Content (success with no body)
        return ResponseEntity.noContent().build();
    }
}
```

#### NoteController.java

```java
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

    @Value("${file.upload-dir}")  // Inject from application.properties
    private String uploadDir;     // Directory where files are stored

    @GetMapping                 // HTTP GET /api/notes
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")        // HTTP GET /api/notes/{id}
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")  // HTTP GET /api/notes/subject/{subjectId}
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    // Handle file upload with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)  // HTTP POST /api/notes
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,    // From form field
            @RequestParam("subjectId") Long subjectId,    // From form field
            @RequestParam("file") MultipartFile file) {   // File upload
        // Create DTO from form data
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        // Return 201 Created status
        return new ResponseEntity<>(
            noteService.createNote(noteUploadDto, file), 
            HttpStatus.CREATED
        );
    }

    // Update note (with optional file replacement)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        
        // If file provided, update with new file
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            // Otherwise just update metadata
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/notes/{id}
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    // File download endpoint
    @GetMapping("/download/{fileName:.+}")  // HTTP GET /api/notes/download/{fileName}
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            // Resolve file path
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            // Check if file exists
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)  // PDF content type
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                // Content-Disposition header for browser download
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);  // File content
            } else {
                return ResponseEntity.notFound().build();  // 404 if not found
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();    // 400 for bad request
        }
    }
}
```

### Configuration

Configuration classes for CORS, exception handling, etc.

#### WebConfig.java

```java
package com.javvy.ezynotesbackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration  // Marks as Spring configuration class
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Configure Cross-Origin Resource Sharing (CORS)
        registry.addMapping("/**")  // Apply to all paths
                .allowedOrigins("http://localhost:3000")  // Allow React dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Allowed HTTP methods
                .allowedHeaders("*")  // Allow all headers
                .allowCredentials(true);  // Allow credentials (cookies, etc.)
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose uploads directory as static resources
        registry.addResourceHandler("/uploads/**")  // URL path
                .addResourceLocations("file:uploads/");  // Physical location
    }
}
```

#### GlobalExceptionHandler.java

```java
package com.javvy.ezynotesbackend.config;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@ControllerAdvice  // Global exception handler for controllers
public class GlobalExceptionHandler {

    // Handle entity not found exceptions (404)
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEntityNotFoundException(EntityNotFoundException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.NOT_FOUND.value());
        errorResponse.put("error", "Not Found");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    // Handle file size limit exceeded (413)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        errorResponse.put("error", "Payload Too Large");
        errorResponse.put("message", "File size exceeds maximum limit (500MB)");
        
        return new ResponseEntity<>(errorResponse, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    // Handle all other exceptions (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        errorResponse.put("error", "Internal Server Error");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## Frontend Implementation

### Component Hierarchy

```
App (App.jsx)
├── Routes
│   ├── Home (pages/Home.jsx)
│   │   ├── Header
│   │   ├── Subject Grid
│   │   │   └── SubjectCard (components/SubjectCard.jsx)
│   │   │       └── NoteList (components/NoteList.jsx)
│   │   └── Footer
│   ├── AdminLogin (pages/admin/AdminLogin.jsx)
│   │   ├── Header
│   │   ├── Login Form
│   │   └── Footer
│   ├── AdminDashboard (pages/admin/AdminDashboard.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Dashboard Stats
│   │   └── Footer
│   ├── SubjectManagement (pages/admin/SubjectManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Subject Form
│   │   ├── Subjects Table
│   │   └── Footer
│   ├── NoteManagement (pages/admin/NoteManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Note Upload Form
│   │   ├── Notes Table
│   │   └── Footer
│   └── NotFound (pages/NotFound.jsx)
```

---

## Database Design

```
# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture with clear separation of concerns:
- RESTful API for data exchange
- Clean component structure
- Database relationships
- File storage system

---

## Architecture Overview

### System Architecture Diagram

```
┌────────────────┐     ┌─────────────────┐     ┌──────────────┐
│                │     │                 │     │              │
│  React         │ ◄─► │  Spring Boot    │ ◄─► │  PostgreSQL  │
│  Frontend      │     │  Backend API    │     │  Database    │
│                │     │                 │     │              │
└────────────────┘     └─────────────────┘     └──────────────┘
        ▲                      ▲
        │                      │
        ▼                      ▼
┌────────────────┐     ┌─────────────────┐
│                │     │                 │
│   Browser      │     │   File System   │
│   (Client)     │     │   (PDFs)        │
│                │     │                 │
└────────────────┘     └─────────────────┘
```

### Project Directory Structure

```
ezynotes/
├── ezynotes-backend/            # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/javvy/ezynotesbackend/
│   │   │   │       ├── config/             # Configuration classes
│   │   │   │       ├── controller/         # REST endpoints
│   │   │   │       ├── dto/                # Data Transfer Objects
│   │   │   │       ├── model/              # Entity models
│   │   │   │       ├── repository/         # Data access layer
│   │   │   │       ├── service/            # Business logic
│   │   │   │       └── EzynotesBackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuration
│   │   └── test/                           # Unit tests
│   └── pom.xml                             # Maven dependencies
│
├── ezynotes-frontend/           # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service calls
│   │   ├── App.jsx              # Main React component
│   │   └── main.jsx             # Entry point
│   ├── index.html               # HTML template
│   ├── package.json             # NPM dependencies
│   └── vite.config.js           # Vite configuration
│
├── uploads/                     # PDF storage directory
└── README.md                    # Project documentation
```

---

## Backend Implementation

### Models (Entities)

These Java classes directly map to database tables using JPA annotations.

#### Subject.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity                         // Marks this class as a JPA entity (maps to database table)
@Table(name = "subjects")       // Specifies the table name in database
@Data                           // Lombok: generates getters, setters, equals, hashCode methods
@NoArgsConstructor              // Lombok: generates a no-args constructor
@AllArgsConstructor             // Lombok: generates a constructor with all args
public class Subject {

    @Id                         // Marks this field as the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment strategy
    private Long id;            // Primary key field
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String name;        // Subject name (e.g., "DBMS")
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String semester;    // Semester info (e.g., "Semester 3")
    
    @CreationTimestamp          // Automatically sets timestamp on creation
    @Column(updatable = false)  // This field cannot be updated once set
    private LocalDateTime createdAt;  // When the subject was created
    
    @OneToMany(                 // One subject can have many notes
        mappedBy = "subject",   // The field in Note class that owns the relationship
        cascade = CascadeType.ALL,  // Operations cascade to related notes
        orphanRemoval = true    // Remove notes when subject is deleted
    )
    private List<Note> notes;   // Collection of related notes
}
```

#### Note.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity                         // Marks this class as a JPA entity
@Table(name = "notes")          // Table name in database
@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // Lombok: no-args constructor
@AllArgsConstructor             // Lombok: all-args constructor
public class Note {

    @Id                         // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    @Column(nullable = false)   // NOT NULL constraint
    private String unitName;    // Name of unit/topic (e.g., "Unit 4: Normalization")
    
    @Column(nullable = false)   // NOT NULL constraint
    private String fileUrl;     // URL to download the PDF file
    
    @CreationTimestamp          // Auto-set timestamp on creation
    @Column(updatable = false)  // Cannot be updated
    private LocalDateTime uploadedAt;  // When the note was uploaded
    
    @ManyToOne(fetch = FetchType.LAZY)  // Many notes belong to one subject
    @JoinColumn(
        name = "subject_id",    // Foreign key column name
        nullable = false        // NOT NULL constraint
    )
    private Subject subject;    // Reference to the parent subject
}
```

### Data Transfer Objects (DTOs)

DTOs transfer data between the controller and service layers, preventing exposure of internal entity details.

#### SubjectDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // No-args constructor
@AllArgsConstructor             // All-args constructor
public class SubjectDto {
    private Long id;            // Subject ID
    private String name;        // Subject name
    private String semester;    // Semester info
    private LocalDateTime createdAt;  // Creation timestamp
}
```

#### NoteDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;            // Note ID
    private String unitName;    // Unit/topic name
    private String fileUrl;     // URL to download the PDF
    private LocalDateTime uploadedAt;  // Upload timestamp
    private Long subjectId;     // ID of parent subject
    private String subjectName; // Name of parent subject
}
```

#### NoteUploadDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteUploadDto {
    private String unitName;    // Unit/topic name
    private Long subjectId;     // ID of parent subject
    
    // Note: The actual file is not included here as it's 
    // transferred via multipart/form-data and handled separately
}
```

### Repositories

Repositories provide database access using Spring Data JPA.

#### SubjectRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // Marks this as a Spring Repository component
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    // JpaRepository provides CRUD methods automatically:
    // - findAll()
    // - findById()
    // - save()
    // - deleteById()
    // etc.
}
```

#### NoteRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // Custom query method: automatically implemented by Spring Data
    // Finds all notes related to a specific subject ID
    List<Note> findBySubjectId(Long subjectId);
}
```

### Services

Services contain business logic and connect repositories to controllers.

#### SubjectService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;

import java.util.List;

public interface SubjectService {
    List<SubjectDto> getAllSubjects();        // Get all subjects
    SubjectDto getSubjectById(Long id);       // Get subject by ID
    SubjectDto createSubject(SubjectDto dto); // Create new subject
    SubjectDto updateSubject(Long id, SubjectDto dto);  // Update subject
    void deleteSubject(Long id);              // Delete subject
}
```

#### SubjectServiceImpl.java (Implementation)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service                // Marks this as a Spring Service component
@RequiredArgsConstructor  // Lombok: constructor for final fields
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;  // Dependency injection

    @Override
    public List<SubjectDto> getAllSubjects() {
        // Get all subjects from repository and convert to DTOs
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        // Find subject by ID or throw exception
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        // Convert to DTO
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        // Convert DTO to entity
        Subject subject = convertToEntity(subjectDto);
        // Save to database
        Subject savedSubject = subjectRepository.save(subject);
        // Return as DTO
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        // Find existing subject
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        // Update fields
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        // Save changes
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        // Check if subject exists
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        // Delete subject (and cascade to related notes due to entity relationship)
        subjectRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    // Helper method: Convert DTO to entity
    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
}
```

#### NoteService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();                   // Get all notes
    List<NoteDto> getNotesBySubjectId(Long subjectId);  // Get notes by subject
    NoteDto getNoteById(Long id);                  // Get note by ID
    
    // Create note with file upload
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update note with new file
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update only note metadata (no file change)
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    
    // Delete note
    void deleteNote(Long id);
}
```

#### NoteServiceImpl.java

```java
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
@RequiredArgsConstructor  // Constructor injection for final fields
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")  // From application.properties
    private String uploadDir;     // Directory where PDF files are saved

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
        // Find parent subject or throw exception
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Save the uploaded file
        String fileName = saveFile(file);
        
        // Generate download URL for the file
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Create new note entity
        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        // Save note to database
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Update note properties
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Update only metadata (not the file)
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        // Find note to get file URL
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the physical file
        deleteFileFromUrl(note.getFileUrl());
        
        // Delete database record
        noteRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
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

    // Helper method: Save uploaded file to disk
    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name to prevent collisions
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file to disk
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    // Helper method: Delete file from disk
    private void deleteFileFromUrl(String fileUrl) {
        try {
            // Extract filename from URL
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            // Find and delete file
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
}
```

### Controllers

Controllers expose REST endpoints for client interaction.

#### SubjectController.java

```java
package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController                 // Marks as REST controller (returns JSON)
@RequestMapping("/api/subjects") // Base URL path for all endpoints in this controller
@RequiredArgsConstructor        // Constructor injection for final fields
public class SubjectController {

    private final SubjectService subjectService;  // Service dependency

    @GetMapping                 // HTTP GET /api/subjects
    public ResponseEntity<List<SubjectDto>> getAllSubjects() {
        // Return 200 OK with subjects data
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")        // HTTP GET /api/subjects/{id}
    public ResponseEntity<SubjectDto> getSubjectById(@PathVariable Long id) {
        // @PathVariable extracts value from URL
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping                // HTTP POST /api/subjects
    public ResponseEntity<SubjectDto> createSubject(@RequestBody SubjectDto subjectDto) {
        // @RequestBody converts JSON to SubjectDto
        // Return 201 Created with the created subject
        return new ResponseEntity<>(subjectService.createSubject(subjectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")        // HTTP PUT /api/subjects/{id}
    public ResponseEntity<SubjectDto> updateSubject(
            @PathVariable Long id, 
            @RequestBody SubjectDto subjectDto) {
        // Return 200 OK with updated subject
        return ResponseEntity.ok(subjectService.updateSubject(id, subjectDto));
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/subjects/{id}
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        // Return 204 No Content (success with no body)
        return ResponseEntity.noContent().build();
    }
}
```

#### NoteController.java

```java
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

    @Value("${file.upload-dir}")  // Inject from application.properties
    private String uploadDir;     // Directory where files are stored

    @GetMapping                 // HTTP GET /api/notes
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")        // HTTP GET /api/notes/{id}
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")  // HTTP GET /api/notes/subject/{subjectId}
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    // Handle file upload with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)  // HTTP POST /api/notes
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,    // From form field
            @RequestParam("subjectId") Long subjectId,    // From form field
            @RequestParam("file") MultipartFile file) {   // File upload
        // Create DTO from form data
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        // Return 201 Created status
        return new ResponseEntity<>(
            noteService.createNote(noteUploadDto, file), 
            HttpStatus.CREATED
        );
    }

    // Update note (with optional file replacement)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        
        // If file provided, update with new file
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            // Otherwise just update metadata
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/notes/{id}
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    // File download endpoint
    @GetMapping("/download/{fileName:.+}")  // HTTP GET /api/notes/download/{fileName}
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            // Resolve file path
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            // Check if file exists
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)  // PDF content type
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                // Content-Disposition header for browser download
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);  // File content
            } else {
                return ResponseEntity.notFound().build();  // 404 if not found
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();    // 400 for bad request
        }
    }
}
```

### Configuration

Configuration classes for CORS, exception handling, etc.

#### WebConfig.java

```java
package com.javvy.ezynotesbackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration  // Marks as Spring configuration class
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Configure Cross-Origin Resource Sharing (CORS)
        registry.addMapping("/**")  // Apply to all paths
                .allowedOrigins("http://localhost:3000")  // Allow React dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Allowed HTTP methods
                .allowedHeaders("*")  // Allow all headers
                .allowCredentials(true);  // Allow credentials (cookies, etc.)
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose uploads directory as static resources
        registry.addResourceHandler("/uploads/**")  // URL path
                .addResourceLocations("file:uploads/");  // Physical location
    }
}
```

#### GlobalExceptionHandler.java

```java
package com.javvy.ezynotesbackend.config;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@ControllerAdvice  // Global exception handler for controllers
public class GlobalExceptionHandler {

    // Handle entity not found exceptions (404)
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEntityNotFoundException(EntityNotFoundException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.NOT_FOUND.value());
        errorResponse.put("error", "Not Found");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    // Handle file size limit exceeded (413)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        errorResponse.put("error", "Payload Too Large");
        errorResponse.put("message", "File size exceeds maximum limit (500MB)");
        
        return new ResponseEntity<>(errorResponse, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    // Handle all other exceptions (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        errorResponse.put("error", "Internal Server Error");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## Frontend Implementation

### Component Hierarchy

```
App (App.jsx)
├── Routes
│   ├── Home (pages/Home.jsx)
│   │   ├── Header
│   │   ├── Subject Grid
│   │   │   └── SubjectCard (components/SubjectCard.jsx)
│   │   │       └── NoteList (components/NoteList.jsx)
│   │   └── Footer
│   ├── AdminLogin (pages/admin/AdminLogin.jsx)
│   │   ├── Header
│   │   ├── Login Form
│   │   └── Footer
│   ├── AdminDashboard (pages/admin/AdminDashboard.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Dashboard Stats
│   │   └── Footer
│   ├── SubjectManagement (pages/admin/SubjectManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Subject Form
│   │   ├── Subjects Table
│   │   └── Footer
│   ├── NoteManagement (pages/admin/NoteManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Note Upload Form
│   │   ├── Notes Table
│   │   └── Footer
│   └── NotFound (pages/NotFound.jsx)
```

---

## Database Design

```
# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture with clear separation of concerns:
- RESTful API for data exchange
- Clean component structure
- Database relationships
- File storage system

---

## Architecture Overview

### System Architecture Diagram

```
┌────────────────┐     ┌─────────────────┐     ┌──────────────┐
│                │     │                 │     │              │
│  React         │ ◄─► │  Spring Boot    │ ◄─► │  PostgreSQL  │
│  Frontend      │     │  Backend API    │     │  Database    │
│                │     │                 │     │              │
└────────────────┘     └─────────────────┘     └──────────────┘
        ▲                      ▲
        │                      │
        ▼                      ▼
┌────────────────┐     ┌─────────────────┐
│                │     │                 │
│   Browser      │     │   File System   │
│   (Client)     │     │   (PDFs)        │
│                │     │                 │
└────────────────┘     └─────────────────┘
```

### Project Directory Structure

```
ezynotes/
├── ezynotes-backend/            # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/javvy/ezynotesbackend/
│   │   │   │       ├── config/             # Configuration classes
│   │   │   │       ├── controller/         # REST endpoints
│   │   │   │       ├── dto/                # Data Transfer Objects
│   │   │   │       ├── model/              # Entity models
│   │   │   │       ├── repository/         # Data access layer
│   │   │   │       ├── service/            # Business logic
│   │   │   │       └── EzynotesBackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuration
│   │   └── test/                           # Unit tests
│   └── pom.xml                             # Maven dependencies
│
├── ezynotes-frontend/           # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service calls
│   │   ├── App.jsx              # Main React component
│   │   └── main.jsx             # Entry point
│   ├── index.html               # HTML template
│   ├── package.json             # NPM dependencies
│   └── vite.config.js           # Vite configuration
│
├── uploads/                     # PDF storage directory
└── README.md                    # Project documentation
```

---

## Backend Implementation

### Models (Entities)

These Java classes directly map to database tables using JPA annotations.

#### Subject.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity                         // Marks this class as a JPA entity (maps to database table)
@Table(name = "subjects")       // Specifies the table name in database
@Data                           // Lombok: generates getters, setters, equals, hashCode methods
@NoArgsConstructor              // Lombok: generates a no-args constructor
@AllArgsConstructor             // Lombok: generates a constructor with all args
public class Subject {

    @Id                         // Marks this field as the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment strategy
    private Long id;            // Primary key field
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String name;        // Subject name (e.g., "DBMS")
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String semester;    // Semester info (e.g., "Semester 3")
    
    @CreationTimestamp          // Automatically sets timestamp on creation
    @Column(updatable = false)  // This field cannot be updated once set
    private LocalDateTime createdAt;  // When the subject was created
    
    @OneToMany(                 // One subject can have many notes
        mappedBy = "subject",   // The field in Note class that owns the relationship
        cascade = CascadeType.ALL,  // Operations cascade to related notes
        orphanRemoval = true    // Remove notes when subject is deleted
    )
    private List<Note> notes;   // Collection of related notes
}
```

#### Note.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity                         // Marks this class as a JPA entity
@Table(name = "notes")          // Table name in database
@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // Lombok: no-args constructor
@AllArgsConstructor             // Lombok: all-args constructor
public class Note {

    @Id                         // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    @Column(nullable = false)   // NOT NULL constraint
    private String unitName;    // Name of unit/topic (e.g., "Unit 4: Normalization")
    
    @Column(nullable = false)   // NOT NULL constraint
    private String fileUrl;     // URL to download the PDF file
    
    @CreationTimestamp          // Auto-set timestamp on creation
    @Column(updatable = false)  // Cannot be updated
    private LocalDateTime uploadedAt;  // When the note was uploaded
    
    @ManyToOne(fetch = FetchType.LAZY)  // Many notes belong to one subject
    @JoinColumn(
        name = "subject_id",    // Foreign key column name
        nullable = false        // NOT NULL constraint
    )
    private Subject subject;    // Reference to the parent subject
}
```

### Data Transfer Objects (DTOs)

DTOs transfer data between the controller and service layers, preventing exposure of internal entity details.

#### SubjectDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // No-args constructor
@AllArgsConstructor             // All-args constructor
public class SubjectDto {
    private Long id;            // Subject ID
    private String name;        // Subject name
    private String semester;    // Semester info
    private LocalDateTime createdAt;  // Creation timestamp
}
```

#### NoteDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;            // Note ID
    private String unitName;    // Unit/topic name
    private String fileUrl;     // URL to download the PDF
    private LocalDateTime uploadedAt;  // Upload timestamp
    private Long subjectId;     // ID of parent subject
    private String subjectName; // Name of parent subject
}
```

#### NoteUploadDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteUploadDto {
    private String unitName;    // Unit/topic name
    private Long subjectId;     // ID of parent subject
    
    // Note: The actual file is not included here as it's 
    // transferred via multipart/form-data and handled separately
}
```

### Repositories

Repositories provide database access using Spring Data JPA.

#### SubjectRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // Marks this as a Spring Repository component
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    // JpaRepository provides CRUD methods automatically:
    // - findAll()
    // - findById()
    // - save()
    // - deleteById()
    // etc.
}
```

#### NoteRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // Custom query method: automatically implemented by Spring Data
    // Finds all notes related to a specific subject ID
    List<Note> findBySubjectId(Long subjectId);
}
```

### Services

Services contain business logic and connect repositories to controllers.

#### SubjectService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;

import java.util.List;

public interface SubjectService {
    List<SubjectDto> getAllSubjects();        // Get all subjects
    SubjectDto getSubjectById(Long id);       // Get subject by ID
    SubjectDto createSubject(SubjectDto dto); // Create new subject
    SubjectDto updateSubject(Long id, SubjectDto dto);  // Update subject
    void deleteSubject(Long id);              // Delete subject
}
```

#### SubjectServiceImpl.java (Implementation)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service                // Marks this as a Spring Service component
@RequiredArgsConstructor  // Lombok: constructor for final fields
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;  // Dependency injection

    @Override
    public List<SubjectDto> getAllSubjects() {
        // Get all subjects from repository and convert to DTOs
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        // Find subject by ID or throw exception
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        // Convert to DTO
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        // Convert DTO to entity
        Subject subject = convertToEntity(subjectDto);
        // Save to database
        Subject savedSubject = subjectRepository.save(subject);
        // Return as DTO
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        // Find existing subject
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        // Update fields
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        // Save changes
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        // Check if subject exists
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        // Delete subject (and cascade to related notes due to entity relationship)
        subjectRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    // Helper method: Convert DTO to entity
    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
}
```

#### NoteService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();                   // Get all notes
    List<NoteDto> getNotesBySubjectId(Long subjectId);  // Get notes by subject
    NoteDto getNoteById(Long id);                  // Get note by ID
    
    // Create note with file upload
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update note with new file
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update only note metadata (no file change)
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    
    // Delete note
    void deleteNote(Long id);
}
```

#### NoteServiceImpl.java

```java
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
@RequiredArgsConstructor  // Constructor injection for final fields
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")  // From application.properties
    private String uploadDir;     // Directory where PDF files are saved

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
        // Find parent subject or throw exception
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Save the uploaded file
        String fileName = saveFile(file);
        
        // Generate download URL for the file
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Create new note entity
        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        // Save note to database
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Update note properties
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Update only metadata (not the file)
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        // Find note to get file URL
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the physical file
        deleteFileFromUrl(note.getFileUrl());
        
        // Delete database record
        noteRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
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

    // Helper method: Save uploaded file to disk
    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name to prevent collisions
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file to disk
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    // Helper method: Delete file from disk
    private void deleteFileFromUrl(String fileUrl) {
        try {
            // Extract filename from URL
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            // Find and delete file
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
}
```

### Controllers

Controllers expose REST endpoints for client interaction.

#### SubjectController.java

```java
package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController                 // Marks as REST controller (returns JSON)
@RequestMapping("/api/subjects") // Base URL path for all endpoints in this controller
@RequiredArgsConstructor        // Constructor injection for final fields
public class SubjectController {

    private final SubjectService subjectService;  // Service dependency

    @GetMapping                 // HTTP GET /api/subjects
    public ResponseEntity<List<SubjectDto>> getAllSubjects() {
        // Return 200 OK with subjects data
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")        // HTTP GET /api/subjects/{id}
    public ResponseEntity<SubjectDto> getSubjectById(@PathVariable Long id) {
        // @PathVariable extracts value from URL
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping                // HTTP POST /api/subjects
    public ResponseEntity<SubjectDto> createSubject(@RequestBody SubjectDto subjectDto) {
        // @RequestBody converts JSON to SubjectDto
        // Return 201 Created with the created subject
        return new ResponseEntity<>(subjectService.createSubject(subjectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")        // HTTP PUT /api/subjects/{id}
    public ResponseEntity<SubjectDto> updateSubject(
            @PathVariable Long id, 
            @RequestBody SubjectDto subjectDto) {
        // Return 200 OK with updated subject
        return ResponseEntity.ok(subjectService.updateSubject(id, subjectDto));
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/subjects/{id}
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        // Return 204 No Content (success with no body)
        return ResponseEntity.noContent().build();
    }
}
```

#### NoteController.java

```java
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

    @Value("${file.upload-dir}")  // Inject from application.properties
    private String uploadDir;     // Directory where files are stored

    @GetMapping                 // HTTP GET /api/notes
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")        // HTTP GET /api/notes/{id}
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")  // HTTP GET /api/notes/subject/{subjectId}
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    // Handle file upload with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)  // HTTP POST /api/notes
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,    // From form field
            @RequestParam("subjectId") Long subjectId,    // From form field
            @RequestParam("file") MultipartFile file) {   // File upload
        // Create DTO from form data
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        // Return 201 Created status
        return new ResponseEntity<>(
            noteService.createNote(noteUploadDto, file), 
            HttpStatus.CREATED
        );
    }

    // Update note (with optional file replacement)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        
        // If file provided, update with new file
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            // Otherwise just update metadata
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/notes/{id}
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    // File download endpoint
    @GetMapping("/download/{fileName:.+}")  // HTTP GET /api/notes/download/{fileName}
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            // Resolve file path
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            // Check if file exists
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)  // PDF content type
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                // Content-Disposition header for browser download
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);  // File content
            } else {
                return ResponseEntity.notFound().build();  // 404 if not found
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();    // 400 for bad request
        }
    }
}
```

### Configuration

Configuration classes for CORS, exception handling, etc.

#### WebConfig.java

```java
package com.javvy.ezynotesbackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration  // Marks as Spring configuration class
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Configure Cross-Origin Resource Sharing (CORS)
        registry.addMapping("/**")  // Apply to all paths
                .allowedOrigins("http://localhost:3000")  // Allow React dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Allowed HTTP methods
                .allowedHeaders("*")  // Allow all headers
                .allowCredentials(true);  // Allow credentials (cookies, etc.)
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose uploads directory as static resources
        registry.addResourceHandler("/uploads/**")  // URL path
                .addResourceLocations("file:uploads/");  // Physical location
    }
}
```

#### GlobalExceptionHandler.java

```java
package com.javvy.ezynotesbackend.config;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@ControllerAdvice  // Global exception handler for controllers
public class GlobalExceptionHandler {

    // Handle entity not found exceptions (404)
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEntityNotFoundException(EntityNotFoundException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.NOT_FOUND.value());
        errorResponse.put("error", "Not Found");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    // Handle file size limit exceeded (413)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        errorResponse.put("error", "Payload Too Large");
        errorResponse.put("message", "File size exceeds maximum limit (500MB)");
        
        return new ResponseEntity<>(errorResponse, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    // Handle all other exceptions (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        errorResponse.put("error", "Internal Server Error");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## Frontend Implementation

### Component Hierarchy

```
App (App.jsx)
├── Routes
│   ├── Home (pages/Home.jsx)
│   │   ├── Header
│   │   ├── Subject Grid
│   │   │   └── SubjectCard (components/SubjectCard.jsx)
│   │   │       └── NoteList (components/NoteList.jsx)
│   │   └── Footer
│   ├── AdminLogin (pages/admin/AdminLogin.jsx)
│   │   ├── Header
│   │   ├── Login Form
│   │   └── Footer
│   ├── AdminDashboard (pages/admin/AdminDashboard.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Dashboard Stats
│   │   └── Footer
│   ├── SubjectManagement (pages/admin/SubjectManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Subject Form
│   │   ├── Subjects Table
│   │   └── Footer
│   ├── NoteManagement (pages/admin/NoteManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Note Upload Form
│   │   ├── Notes Table
│   │   └── Footer
│   └── NotFound (pages/NotFound.jsx)
```

---

## Database Design

```
# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture with clear separation of concerns:
- RESTful API for data exchange
- Clean component structure
- Database relationships
- File storage system

---

## Architecture Overview

### System Architecture Diagram

```
┌────────────────┐     ┌─────────────────┐     ┌──────────────┐
│                │     │                 │     │              │
│  React         │ ◄─► │  Spring Boot    │ ◄─► │  PostgreSQL  │
│  Frontend      │     │  Backend API    │     │  Database    │
│                │     │                 │     │              │
└────────────────┘     └─────────────────┘     └──────────────┘
        ▲                      ▲
        │                      │
        ▼                      ▼
┌────────────────┐     ┌─────────────────┐
│                │     │                 │
│   Browser      │     │   File System   │
│   (Client)     │     │   (PDFs)        │
│                │     │                 │
└────────────────┘     └─────────────────┘
```

### Project Directory Structure

```
ezynotes/
├── ezynotes-backend/            # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/javvy/ezynotesbackend/
│   │   │   │       ├── config/             # Configuration classes
│   │   │   │       ├── controller/         # REST endpoints
│   │   │   │       ├── dto/                # Data Transfer Objects
│   │   │   │       ├── model/              # Entity models
│   │   │   │       ├── repository/         # Data access layer
│   │   │   │       ├── service/            # Business logic
│   │   │   │       └── EzynotesBackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuration
│   │   └── test/                           # Unit tests
│   └── pom.xml                             # Maven dependencies
│
├── ezynotes-frontend/           # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service calls
│   │   ├── App.jsx              # Main React component
│   │   └── main.jsx             # Entry point
│   ├── index.html               # HTML template
│   ├── package.json             # NPM dependencies
│   └── vite.config.js           # Vite configuration
│
├── uploads/                     # PDF storage directory
└── README.md                    # Project documentation
```

---

## Backend Implementation

### Models (Entities)

These Java classes directly map to database tables using JPA annotations.

#### Subject.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity                         // Marks this class as a JPA entity (maps to database table)
@Table(name = "subjects")       // Specifies the table name in database
@Data                           // Lombok: generates getters, setters, equals, hashCode methods
@NoArgsConstructor              // Lombok: generates a no-args constructor
@AllArgsConstructor             // Lombok: generates a constructor with all args
public class Subject {

    @Id                         // Marks this field as the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment strategy
    private Long id;            // Primary key field
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String name;        // Subject name (e.g., "DBMS")
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String semester;    // Semester info (e.g., "Semester 3")
    
    @CreationTimestamp          // Automatically sets timestamp on creation
    @Column(updatable = false)  // This field cannot be updated once set
    private LocalDateTime createdAt;  // When the subject was created
    
    @OneToMany(                 // One subject can have many notes
        mappedBy = "subject",   // The field in Note class that owns the relationship
        cascade = CascadeType.ALL,  // Operations cascade to related notes
        orphanRemoval = true    // Remove notes when subject is deleted
    )
    private List<Note> notes;   // Collection of related notes
}
```

#### Note.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity                         // Marks this class as a JPA entity
@Table(name = "notes")          // Table name in database
@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // Lombok: no-args constructor
@AllArgsConstructor             // Lombok: all-args constructor
public class Note {

    @Id                         // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    @Column(nullable = false)   // NOT NULL constraint
    private String unitName;    // Name of unit/topic (e.g., "Unit 4: Normalization")
    
    @Column(nullable = false)   // NOT NULL constraint
    private String fileUrl;     // URL to download the PDF file
    
    @CreationTimestamp          // Auto-set timestamp on creation
    @Column(updatable = false)  // Cannot be updated
    private LocalDateTime uploadedAt;  // When the note was uploaded
    
    @ManyToOne(fetch = FetchType.LAZY)  // Many notes belong to one subject
    @JoinColumn(
        name = "subject_id",    // Foreign key column name
        nullable = false        // NOT NULL constraint
    )
    private Subject subject;    // Reference to the parent subject
}
```

### Data Transfer Objects (DTOs)

DTOs transfer data between the controller and service layers, preventing exposure of internal entity details.

#### SubjectDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // No-args constructor
@AllArgsConstructor             // All-args constructor
public class SubjectDto {
    private Long id;            // Subject ID
    private String name;        // Subject name
    private String semester;    // Semester info
    private LocalDateTime createdAt;  // Creation timestamp
}
```

#### NoteDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;            // Note ID
    private String unitName;    // Unit/topic name
    private String fileUrl;     // URL to download the PDF
    private LocalDateTime uploadedAt;  // Upload timestamp
    private Long subjectId;     // ID of parent subject
    private String subjectName; // Name of parent subject
}
```

#### NoteUploadDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteUploadDto {
    private String unitName;    // Unit/topic name
    private Long subjectId;     // ID of parent subject
    
    // Note: The actual file is not included here as it's 
    // transferred via multipart/form-data and handled separately
}
```

### Repositories

Repositories provide database access using Spring Data JPA.

#### SubjectRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // Marks this as a Spring Repository component
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    // JpaRepository provides CRUD methods automatically:
    // - findAll()
    // - findById()
    // - save()
    // - deleteById()
    // etc.
}
```

#### NoteRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // Custom query method: automatically implemented by Spring Data
    // Finds all notes related to a specific subject ID
    List<Note> findBySubjectId(Long subjectId);
}
```

### Services

Services contain business logic and connect repositories to controllers.

#### SubjectService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;

import java.util.List;

public interface SubjectService {
    List<SubjectDto> getAllSubjects();        // Get all subjects
    SubjectDto getSubjectById(Long id);       // Get subject by ID
    SubjectDto createSubject(SubjectDto dto); // Create new subject
    SubjectDto updateSubject(Long id, SubjectDto dto);  // Update subject
    void deleteSubject(Long id);              // Delete subject
}
```

#### SubjectServiceImpl.java (Implementation)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service                // Marks this as a Spring Service component
@RequiredArgsConstructor  // Lombok: constructor for final fields
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;  // Dependency injection

    @Override
    public List<SubjectDto> getAllSubjects() {
        // Get all subjects from repository and convert to DTOs
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        // Find subject by ID or throw exception
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        // Convert to DTO
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        // Convert DTO to entity
        Subject subject = convertToEntity(subjectDto);
        // Save to database
        Subject savedSubject = subjectRepository.save(subject);
        // Return as DTO
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        // Find existing subject
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        // Update fields
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        // Save changes
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        // Check if subject exists
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        // Delete subject (and cascade to related notes due to entity relationship)
        subjectRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    // Helper method: Convert DTO to entity
    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
}
```

#### NoteService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();                   // Get all notes
    List<NoteDto> getNotesBySubjectId(Long subjectId);  // Get notes by subject
    NoteDto getNoteById(Long id);                  // Get note by ID
    
    // Create note with file upload
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update note with new file
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update only note metadata (no file change)
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    
    // Delete note
    void deleteNote(Long id);
}
```

#### NoteServiceImpl.java

```java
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
@RequiredArgsConstructor  // Constructor injection for final fields
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")  // From application.properties
    private String uploadDir;     // Directory where PDF files are saved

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
        // Find parent subject or throw exception
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Save the uploaded file
        String fileName = saveFile(file);
        
        // Generate download URL for the file
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Create new note entity
        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        // Save note to database
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Update note properties
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Update only metadata (not the file)
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        // Find note to get file URL
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the physical file
        deleteFileFromUrl(note.getFileUrl());
        
        // Delete database record
        noteRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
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

    // Helper method: Save uploaded file to disk
    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name to prevent collisions
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file to disk
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    // Helper method: Delete file from disk
    private void deleteFileFromUrl(String fileUrl) {
        try {
            // Extract filename from URL
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            // Find and delete file
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
}
```

### Controllers

Controllers expose REST endpoints for client interaction.

#### SubjectController.java

```java
package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController                 // Marks as REST controller (returns JSON)
@RequestMapping("/api/subjects") // Base URL path for all endpoints in this controller
@RequiredArgsConstructor        // Constructor injection for final fields
public class SubjectController {

    private final SubjectService subjectService;  // Service dependency

    @GetMapping                 // HTTP GET /api/subjects
    public ResponseEntity<List<SubjectDto>> getAllSubjects() {
        // Return 200 OK with subjects data
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")        // HTTP GET /api/subjects/{id}
    public ResponseEntity<SubjectDto> getSubjectById(@PathVariable Long id) {
        // @PathVariable extracts value from URL
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping                // HTTP POST /api/subjects
    public ResponseEntity<SubjectDto> createSubject(@RequestBody SubjectDto subjectDto) {
        // @RequestBody converts JSON to SubjectDto
        // Return 201 Created with the created subject
        return new ResponseEntity<>(subjectService.createSubject(subjectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")        // HTTP PUT /api/subjects/{id}
    public ResponseEntity<SubjectDto> updateSubject(
            @PathVariable Long id, 
            @RequestBody SubjectDto subjectDto) {
        // Return 200 OK with updated subject
        return ResponseEntity.ok(subjectService.updateSubject(id, subjectDto));
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/subjects/{id}
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        // Return 204 No Content (success with no body)
        return ResponseEntity.noContent().build();
    }
}
```

#### NoteController.java

```java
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

    @Value("${file.upload-dir}")  // Inject from application.properties
    private String uploadDir;     // Directory where files are stored

    @GetMapping                 // HTTP GET /api/notes
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")        // HTTP GET /api/notes/{id}
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")  // HTTP GET /api/notes/subject/{subjectId}
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    // Handle file upload with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)  // HTTP POST /api/notes
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,    // From form field
            @RequestParam("subjectId") Long subjectId,    // From form field
            @RequestParam("file") MultipartFile file) {   // File upload
        // Create DTO from form data
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        // Return 201 Created status
        return new ResponseEntity<>(
            noteService.createNote(noteUploadDto, file), 
            HttpStatus.CREATED
        );
    }

    // Update note (with optional file replacement)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        
        // If file provided, update with new file
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            // Otherwise just update metadata
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/notes/{id}
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    // File download endpoint
    @GetMapping("/download/{fileName:.+}")  // HTTP GET /api/notes/download/{fileName}
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            // Resolve file path
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            // Check if file exists
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)  // PDF content type
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                // Content-Disposition header for browser download
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);  // File content
            } else {
                return ResponseEntity.notFound().build();  // 404 if not found
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();    // 400 for bad request
        }
    }
}
```

### Configuration

Configuration classes for CORS, exception handling, etc.

#### WebConfig.java

```java
package com.javvy.ezynotesbackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration  // Marks as Spring configuration class
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Configure Cross-Origin Resource Sharing (CORS)
        registry.addMapping("/**")  // Apply to all paths
                .allowedOrigins("http://localhost:3000")  // Allow React dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Allowed HTTP methods
                .allowedHeaders("*")  // Allow all headers
                .allowCredentials(true);  // Allow credentials (cookies, etc.)
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose uploads directory as static resources
        registry.addResourceHandler("/uploads/**")  // URL path
                .addResourceLocations("file:uploads/");  // Physical location
    }
}
```

#### GlobalExceptionHandler.java

```java
package com.javvy.ezynotesbackend.config;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@ControllerAdvice  // Global exception handler for controllers
public class GlobalExceptionHandler {

    // Handle entity not found exceptions (404)
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEntityNotFoundException(EntityNotFoundException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.NOT_FOUND.value());
        errorResponse.put("error", "Not Found");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    // Handle file size limit exceeded (413)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        errorResponse.put("error", "Payload Too Large");
        errorResponse.put("message", "File size exceeds maximum limit (500MB)");
        
        return new ResponseEntity<>(errorResponse, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    // Handle all other exceptions (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        errorResponse.put("error", "Internal Server Error");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## Frontend Implementation

### Component Hierarchy

```
App (App.jsx)
├── Routes
│   ├── Home (pages/Home.jsx)
│   │   ├── Header
│   │   ├── Subject Grid
│   │   │   └── SubjectCard (components/SubjectCard.jsx)
│   │   │       └── NoteList (components/NoteList.jsx)
│   │   └── Footer
│   ├── AdminLogin (pages/admin/AdminLogin.jsx)
│   │   ├── Header
│   │   ├── Login Form
│   │   └── Footer
│   ├── AdminDashboard (pages/admin/AdminDashboard.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Dashboard Stats
│   │   └── Footer
│   ├── SubjectManagement (pages/admin/SubjectManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Subject Form
│   │   ├── Subjects Table
│   │   └── Footer
│   ├── NoteManagement (pages/admin/NoteManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Note Upload Form
│   │   ├── Notes Table
│   │   └── Footer
│   └── NotFound (pages/NotFound.jsx)
```

---

## Database Design

```
# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture with clear separation of concerns:
- RESTful API for data exchange
- Clean component structure
- Database relationships
- File storage system

---

## Architecture Overview

### System Architecture Diagram

```
┌────────────────┐     ┌─────────────────┐     ┌──────────────┐
│                │     │                 │     │              │
│  React         │ ◄─► │  Spring Boot    │ ◄─► │  PostgreSQL  │
│  Frontend      │     │  Backend API    │     │  Database    │
│                │     │                 │     │              │
└────────────────┘     └─────────────────┘     └──────────────┘
        ▲                      ▲
        │                      │
        ▼                      ▼
┌────────────────┐     ┌─────────────────┐
│                │     │                 │
│   Browser      │     │   File System   │
│   (Client)     │     │   (PDFs)        │
│                │     │                 │
└────────────────┘     └─────────────────┘
```

### Project Directory Structure

```
ezynotes/
├── ezynotes-backend/            # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/javvy/ezynotesbackend/
│   │   │   │       ├── config/             # Configuration classes
│   │   │   │       ├── controller/         # REST endpoints
│   │   │   │       ├── dto/                # Data Transfer Objects
│   │   │   │       ├── model/              # Entity models
│   │   │   │       ├── repository/         # Data access layer
│   │   │   │       ├── service/            # Business logic
│   │   │   │       └── EzynotesBackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuration
│   │   └── test/                           # Unit tests
│   └── pom.xml                             # Maven dependencies
│
├── ezynotes-frontend/           # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service calls
│   │   ├── App.jsx              # Main React component
│   │   └── main.jsx             # Entry point
│   ├── index.html               # HTML template
│   ├── package.json             # NPM dependencies
│   └── vite.config.js           # Vite configuration
│
├── uploads/                     # PDF storage directory
└── README.md                    # Project documentation
```

---

## Backend Implementation

### Models (Entities)

These Java classes directly map to database tables using JPA annotations.

#### Subject.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity                         // Marks this class as a JPA entity (maps to database table)
@Table(name = "subjects")       // Specifies the table name in database
@Data                           // Lombok: generates getters, setters, equals, hashCode methods
@NoArgsConstructor              // Lombok: generates a no-args constructor
@AllArgsConstructor             // Lombok: generates a constructor with all args
public class Subject {

    @Id                         // Marks this field as the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment strategy
    private Long id;            // Primary key field
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String name;        // Subject name (e.g., "DBMS")
    
    @Column(nullable = false)   // DB column constraint: NOT NULL
    private String semester;    // Semester info (e.g., "Semester 3")
    
    @CreationTimestamp          // Automatically sets timestamp on creation
    @Column(updatable = false)  // This field cannot be updated once set
    private LocalDateTime createdAt;  // When the subject was created
    
    @OneToMany(                 // One subject can have many notes
        mappedBy = "subject",   // The field in Note class that owns the relationship
        cascade = CascadeType.ALL,  // Operations cascade to related notes
        orphanRemoval = true    // Remove notes when subject is deleted
    )
    private List<Note> notes;   // Collection of related notes
}
```

#### Note.java

```java
package com.javvy.ezynotesbackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity                         // Marks this class as a JPA entity
@Table(name = "notes")          // Table name in database
@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // Lombok: no-args constructor
@AllArgsConstructor             // Lombok: all-args constructor
public class Note {

    @Id                         // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    @Column(nullable = false)   // NOT NULL constraint
    private String unitName;    // Name of unit/topic (e.g., "Unit 4: Normalization")
    
    @Column(nullable = false)   // NOT NULL constraint
    private String fileUrl;     // URL to download the PDF file
    
    @CreationTimestamp          // Auto-set timestamp on creation
    @Column(updatable = false)  // Cannot be updated
    private LocalDateTime uploadedAt;  // When the note was uploaded
    
    @ManyToOne(fetch = FetchType.LAZY)  // Many notes belong to one subject
    @JoinColumn(
        name = "subject_id",    // Foreign key column name
        nullable = false        // NOT NULL constraint
    )
    private Subject subject;    // Reference to the parent subject
}
```

### Data Transfer Objects (DTOs)

DTOs transfer data between the controller and service layers, preventing exposure of internal entity details.

#### SubjectDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data                           // Lombok: getters, setters, etc.
@NoArgsConstructor              // No-args constructor
@AllArgsConstructor             // All-args constructor
public class SubjectDto {
    private Long id;            // Subject ID
    private String name;        // Subject name
    private String semester;    // Semester info
    private LocalDateTime createdAt;  // Creation timestamp
}
```

#### NoteDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;            // Note ID
    private String unitName;    // Unit/topic name
    private String fileUrl;     // URL to download the PDF
    private LocalDateTime uploadedAt;  // Upload timestamp
    private Long subjectId;     // ID of parent subject
    private String subjectName; // Name of parent subject
}
```

#### NoteUploadDto.java

```java
package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteUploadDto {
    private String unitName;    // Unit/topic name
    private Long subjectId;     // ID of parent subject
    
    // Note: The actual file is not included here as it's 
    // transferred via multipart/form-data and handled separately
}
```

### Repositories

Repositories provide database access using Spring Data JPA.

#### SubjectRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // Marks this as a Spring Repository component
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    // JpaRepository provides CRUD methods automatically:
    // - findAll()
    // - findById()
    // - save()
    // - deleteById()
    // etc.
}
```

#### NoteRepository.java

```java
package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // Custom query method: automatically implemented by Spring Data
    // Finds all notes related to a specific subject ID
    List<Note> findBySubjectId(Long subjectId);
}
```

### Services

Services contain business logic and connect repositories to controllers.

#### SubjectService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;

import java.util.List;

public interface SubjectService {
    List<SubjectDto> getAllSubjects();        // Get all subjects
    SubjectDto getSubjectById(Long id);       // Get subject by ID
    SubjectDto createSubject(SubjectDto dto); // Create new subject
    SubjectDto updateSubject(Long id, SubjectDto dto);  // Update subject
    void deleteSubject(Long id);              // Delete subject
}
```

#### SubjectServiceImpl.java (Implementation)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service                // Marks this as a Spring Service component
@RequiredArgsConstructor  // Lombok: constructor for final fields
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;  // Dependency injection

    @Override
    public List<SubjectDto> getAllSubjects() {
        // Get all subjects from repository and convert to DTOs
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        // Find subject by ID or throw exception
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        // Convert to DTO
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        // Convert DTO to entity
        Subject subject = convertToEntity(subjectDto);
        // Save to database
        Subject savedSubject = subjectRepository.save(subject);
        // Return as DTO
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        // Find existing subject
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        // Update fields
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        // Save changes
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        // Check if subject exists
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        // Delete subject (and cascade to related notes due to entity relationship)
        subjectRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    // Helper method: Convert DTO to entity
    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
}
```

#### NoteService.java (Interface)

```java
package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.NoteDto;
import com.javvy.ezynotesbackend.dto.NoteUploadDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NoteService {
    List<NoteDto> getAllNotes();                   // Get all notes
    List<NoteDto> getNotesBySubjectId(Long subjectId);  // Get notes by subject
    NoteDto getNoteById(Long id);                  // Get note by ID
    
    // Create note with file upload
    NoteDto createNote(NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update note with new file
    NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file);
    
    // Update only note metadata (no file change)
    NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto);
    
    // Delete note
    void deleteNote(Long id);
}
```

#### NoteServiceImpl.java

```java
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
@RequiredArgsConstructor  // Constructor injection for final fields
public class NoteServiceImpl implements NoteService {

    private final NoteRepository noteRepository;
    private final SubjectRepository subjectRepository;

    @Value("${file.upload-dir}")  // From application.properties
    private String uploadDir;     // Directory where PDF files are saved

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
        // Find parent subject or throw exception
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Save the uploaded file
        String fileName = saveFile(file);
        
        // Generate download URL for the file
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Create new note entity
        Note note = new Note();
        note.setUnitName(noteUploadDto.getUnitName());
        note.setSubject(subject);
        note.setFileUrl(fileDownloadUri);

        // Save note to database
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    @Override
    public NoteDto updateNote(Long id, NoteUploadDto noteUploadDto, MultipartFile file) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Delete old file if exists
        deleteFileFromUrl(existingNote.getFileUrl());

        // Save new file
        String fileName = saveFile(file);
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/notes/download/")
                .path(fileName)
                .toUriString();

        // Update note properties
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);
        existingNote.setFileUrl(fileDownloadUri);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public NoteDto updateNoteMetadata(Long id, NoteUploadDto noteUploadDto) {
        // Find existing note
        Note existingNote = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Find parent subject
        Subject subject = subjectRepository.findById(noteUploadDto.getSubjectId())
                .orElseThrow(() -> new EntityNotFoundException(
                    "Subject not found with id: " + noteUploadDto.getSubjectId()));

        // Update only metadata (not the file)
        existingNote.setUnitName(noteUploadDto.getUnitName());
        existingNote.setSubject(subject);

        // Save changes
        Note updatedNote = noteRepository.save(existingNote);
        return convertToDto(updatedNote);
    }

    @Override
    public void deleteNote(Long id) {
        // Find note to get file URL
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        
        // Delete the physical file
        deleteFileFromUrl(note.getFileUrl());
        
        // Delete database record
        noteRepository.deleteById(id);
    }

    // Helper method: Convert entity to DTO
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

    // Helper method: Save uploaded file to disk
    private String saveFile(MultipartFile file) {
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique file name to prevent collisions
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Save file to disk
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    // Helper method: Delete file from disk
    private void deleteFileFromUrl(String fileUrl) {
        try {
            // Extract filename from URL
            String fileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            // Find and delete file
            Path filePath = Paths.get(uploadDir).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't throw exception
            System.err.println("Failed to delete file: " + e.getMessage());
        }
    }
}
```

### Controllers

Controllers expose REST endpoints for client interaction.

#### SubjectController.java

```java
package com.javvy.ezynotesbackend.controller;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController                 // Marks as REST controller (returns JSON)
@RequestMapping("/api/subjects") // Base URL path for all endpoints in this controller
@RequiredArgsConstructor        // Constructor injection for final fields
public class SubjectController {

    private final SubjectService subjectService;  // Service dependency

    @GetMapping                 // HTTP GET /api/subjects
    public ResponseEntity<List<SubjectDto>> getAllSubjects() {
        // Return 200 OK with subjects data
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")        // HTTP GET /api/subjects/{id}
    public ResponseEntity<SubjectDto> getSubjectById(@PathVariable Long id) {
        // @PathVariable extracts value from URL
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping                // HTTP POST /api/subjects
    public ResponseEntity<SubjectDto> createSubject(@RequestBody SubjectDto subjectDto) {
        // @RequestBody converts JSON to SubjectDto
        // Return 201 Created with the created subject
        return new ResponseEntity<>(subjectService.createSubject(subjectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")        // HTTP PUT /api/subjects/{id}
    public ResponseEntity<SubjectDto> updateSubject(
            @PathVariable Long id, 
            @RequestBody SubjectDto subjectDto) {
        // Return 200 OK with updated subject
        return ResponseEntity.ok(subjectService.updateSubject(id, subjectDto));
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/subjects/{id}
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        // Return 204 No Content (success with no body)
        return ResponseEntity.noContent().build();
    }
}
```

#### NoteController.java

```java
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

    @Value("${file.upload-dir}")  // Inject from application.properties
    private String uploadDir;     // Directory where files are stored

    @GetMapping                 // HTTP GET /api/notes
    public ResponseEntity<List<NoteDto>> getAllNotes() {
        return ResponseEntity.ok(noteService.getAllNotes());
    }

    @GetMapping("/{id}")        // HTTP GET /api/notes/{id}
    public ResponseEntity<NoteDto> getNoteById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(id));
    }

    @GetMapping("/subject/{subjectId}")  // HTTP GET /api/notes/subject/{subjectId}
    public ResponseEntity<List<NoteDto>> getNotesBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(noteService.getNotesBySubjectId(subjectId));
    }

    // Handle file upload with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)  // HTTP POST /api/notes
    public ResponseEntity<NoteDto> createNote(
            @RequestParam("unitName") String unitName,    // From form field
            @RequestParam("subjectId") Long subjectId,    // From form field
            @RequestParam("file") MultipartFile file) {   // File upload
        // Create DTO from form data
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        // Return 201 Created status
        return new ResponseEntity<>(
            noteService.createNote(noteUploadDto, file), 
            HttpStatus.CREATED
        );
    }

    // Update note (with optional file replacement)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable Long id,
            @RequestParam("unitName") String unitName,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        NoteUploadDto noteUploadDto = new NoteUploadDto(unitName, subjectId);
        
        // If file provided, update with new file
        if (file != null && !file.isEmpty()) {
            return ResponseEntity.ok(noteService.updateNote(id, noteUploadDto, file));
        } else {
            // Otherwise just update metadata
            return ResponseEntity.ok(noteService.updateNoteMetadata(id, noteUploadDto));
        }
    }

    @DeleteMapping("/{id}")     // HTTP DELETE /api/notes/{id}
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    // File download endpoint
    @GetMapping("/download/{fileName:.+}")  // HTTP GET /api/notes/download/{fileName}
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            // Resolve file path
            Path filePath = Paths.get(uploadDir).resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            // Check if file exists
            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)  // PDF content type
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                // Content-Disposition header for browser download
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);  // File content
            } else {
                return ResponseEntity.notFound().build();  // 404 if not found
            }
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();    // 400 for bad request
        }
    }
}
```

### Configuration

Configuration classes for CORS, exception handling, etc.

#### WebConfig.java

```java
package com.javvy.ezynotesbackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration  // Marks as Spring configuration class
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Configure Cross-Origin Resource Sharing (CORS)
        registry.addMapping("/**")  // Apply to all paths
                .allowedOrigins("http://localhost:3000")  // Allow React dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Allowed HTTP methods
                .allowedHeaders("*")  // Allow all headers
                .allowCredentials(true);  // Allow credentials (cookies, etc.)
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose uploads directory as static resources
        registry.addResourceHandler("/uploads/**")  // URL path
                .addResourceLocations("file:uploads/");  // Physical location
    }
}
```

#### GlobalExceptionHandler.java

```java
package com.javvy.ezynotesbackend.config;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@ControllerAdvice  // Global exception handler for controllers
public class GlobalExceptionHandler {

    // Handle entity not found exceptions (404)
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEntityNotFoundException(EntityNotFoundException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.NOT_FOUND.value());
        errorResponse.put("error", "Not Found");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    // Handle file size limit exceeded (413)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        errorResponse.put("error", "Payload Too Large");
        errorResponse.put("message", "File size exceeds maximum limit (500MB)");
        
        return new ResponseEntity<>(errorResponse, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    // Handle all other exceptions (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        errorResponse.put("error", "Internal Server Error");
        errorResponse.put("message", ex.getMessage());
        
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## Frontend Implementation

### Component Hierarchy

```
App (App.jsx)
├── Routes
│   ├── Home (pages/Home.jsx)
│   │   ├── Header
│   │   ├── Subject Grid
│   │   │   └── SubjectCard (components/SubjectCard.jsx)
│   │   │       └── NoteList (components/NoteList.jsx)
│   │   └── Footer
│   ├── AdminLogin (pages/admin/AdminLogin.jsx)
│   │   ├── Header
│   │   ├── Login Form
│   │   └── Footer
│   ├── AdminDashboard (pages/admin/AdminDashboard.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Dashboard Stats
│   │   └── Footer
│   ├── SubjectManagement (pages/admin/SubjectManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Subject Form
│   │   ├── Subjects Table
│   │   └── Footer
│   ├── NoteManagement (pages/admin/NoteManagement.jsx)
│   │   ├── Header (Admin Mode)
│   │   ├── Note Upload Form
│   │   ├── Notes Table
│   │   └── Footer
│   └── NotFound (pages/NotFound.jsx)
```

---

## Database Design

```
# EzyNotes - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Backend Implementation](#backend-implementation)
   - [Models (Entities)](#models-entities)
   - [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
   - [Repositories](#repositories)
   - [Services](#services)
   - [Controllers](#controllers)
   - [Configuration](#configuration)
4. [Frontend Implementation](#frontend-implementation)
   - [Component Hierarchy](#component-hierarchy)
   - [State Management](#state-management)
   - [API Integration](#api-integration)
   - [Routing](#routing)
   - [UI Components](#ui-components)
5. [Database Design](#database-design)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [File Upload/Download System](#file-uploaddownload-system)
8. [Authentication System](#authentication-system)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Setup and Deployment Guide](#setup-and-deployment-guide)
11. [Common Use Cases Explained](#common-use-cases-explained)
12. [Project Demo](#project-demo)

---

## Project Overview

EzyNotes is a full-stack web application designed to help college students access and download study materials. The platform consists of two main components:

- **Public User Portal**: Allows students to browse subjects, view notes, and download PDFs
- **Admin Portal**: Enables administrators to manage subjects and notes (create, update, delete)

**Tech Stack**:
- **Backend**: Java 17+, Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Frontend**: React.js 18, React Router 6, Axios, Tailwind CSS
- **Build Tools**: Maven, Vite

The application follows a modern architecture