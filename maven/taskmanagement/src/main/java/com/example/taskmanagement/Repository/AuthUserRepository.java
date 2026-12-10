package com.example.taskmanagement.Repository;


import com.example.taskmanagement.Entity.AuthUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface AuthUserRepository extends JpaRepository<AuthUser, Long> {


    // Returns a List<AuthUser> so it matches json-server's array response: res.data[0]
    List<AuthUser> findByEmail(String email);
}

