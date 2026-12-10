package com.example.taskmanagement.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.taskmanagement.Entity.Tasks;

public interface TaskRepository extends JpaRepository<Tasks, Long> {
}