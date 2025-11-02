package com.javvy.ezynotesbackend.repository;

import com.javvy.ezynotesbackend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
} 