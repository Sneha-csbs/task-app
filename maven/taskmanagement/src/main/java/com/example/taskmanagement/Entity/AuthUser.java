package com.example.taskmanagement.Entity;


import jakarta.persistence.*;
import lombok.Data;


/**
 * Creates a brand-new table named "auth_users" in MySQL
 * with columns: id, name, email, password.
 */
@Entity
@Table(name = "auth_users")
@Data
public class AuthUser {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Column(nullable = false)
    private String name;


    @Column(nullable = false, unique = true)
    private String email;


    @Column(nullable = false)
    private String password;
}
