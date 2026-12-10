package com.example.taskmanagement.Service;


import com.example.taskmanagement.Entity.AuthUser;
import com.example.taskmanagement.Repository.AuthUserRepository;
import org.springframework.stereotype.Service;


import java.util.List;


@Service
public class AuthService {


    private final AuthUserRepository authUserRepo;


    // Constructor Injection
    public AuthService(AuthUserRepository authUserRepo) {
        this.authUserRepo = authUserRepo;
    }


    // Fetch users matching email (returns empty list [] if not found)
    public List<AuthUser> getUserByEmail(String email) {
        if (email != null && !email.isEmpty()) {
            return authUserRepo.findByEmail(email);
        }
        return authUserRepo.findAll();
    }


    // Save new registered user into MySQL
    public AuthUser registerUser(AuthUser user) {
        return authUserRepo.save(user);
    }
}
