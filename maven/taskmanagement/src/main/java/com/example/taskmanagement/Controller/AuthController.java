package com.example.taskmanagement.Controller;


import com.example.taskmanagement.Entity.AuthUser;
import com.example.taskmanagement.Service.AuthService;
import org.springframework.web.bind.annotation.*;


import java.util.List;


@CrossOrigin(origins = "http://localhost:3000") // Allows React (port 3000) to call Spring Boot
@RestController
@RequestMapping("/user") // Matches your existing /user endpoint from json-server!
public class AuthController {


    private final AuthService authService;


    public AuthController(AuthService authService) {
        this.authService = authService;
    }


    // 1. Matches: axios.get("http://localhost:8081/user?email=...")
    @GetMapping
    public List<AuthUser> getUserByEmail(@RequestParam(required = false) String email) {
        return authService.getUserByEmail(email);
    }


    // 2. Matches: axios.post("http://localhost:8081/user", { name, email, password })
    @PostMapping
    public AuthUser registerUser(@RequestBody AuthUser user) {
        return authService.registerUser(user);
    }
}
