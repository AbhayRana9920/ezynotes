package com.javvy.ezynotesbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;
    private String unitName;
    private String fileUrl;
    private LocalDateTime uploadedAt;
    private Long subjectId;
    private String subjectName;
} 