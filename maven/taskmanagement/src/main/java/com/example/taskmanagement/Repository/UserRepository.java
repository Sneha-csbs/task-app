
package com.example.taskmanagement.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.taskmanagement.Entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
}
