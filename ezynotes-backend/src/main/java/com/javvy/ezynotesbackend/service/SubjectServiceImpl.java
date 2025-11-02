package com.javvy.ezynotesbackend.service;

import com.javvy.ezynotesbackend.dto.SubjectDto;
import com.javvy.ezynotesbackend.model.Subject;
import com.javvy.ezynotesbackend.repository.SubjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;

    @Override
    public List<SubjectDto> getAllSubjects() {
        return subjectRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDto getSubjectById(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        return convertToDto(subject);
    }

    @Override
    public SubjectDto createSubject(SubjectDto subjectDto) {
        Subject subject = convertToEntity(subjectDto);
        Subject savedSubject = subjectRepository.save(subject);
        return convertToDto(savedSubject);
    }

    @Override
    public SubjectDto updateSubject(Long id, SubjectDto subjectDto) {
        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Subject not found with id: " + id));
        
        existingSubject.setName(subjectDto.getName());
        existingSubject.setSemester(subjectDto.getSemester());
        
        Subject updatedSubject = subjectRepository.save(existingSubject);
        return convertToDto(updatedSubject);
    }

    @Override
    public void deleteSubject(Long id) {
        if (!subjectRepository.existsById(id)) {
            throw new EntityNotFoundException("Subject not found with id: " + id);
        }
        subjectRepository.deleteById(id);
    }

    private SubjectDto convertToDto(Subject subject) {
        return new SubjectDto(
                subject.getId(),
                subject.getName(),
                subject.getSemester(),
                subject.getCreatedAt()
        );
    }

    private Subject convertToEntity(SubjectDto subjectDto) {
        Subject subject = new Subject();
        subject.setName(subjectDto.getName());
        subject.setSemester(subjectDto.getSemester());
        return subject;
    }
} 