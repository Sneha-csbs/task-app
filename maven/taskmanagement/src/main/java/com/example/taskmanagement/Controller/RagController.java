package com.example.taskmanagement.Controller;

import com.example.taskmanagement.Dto.RagAskRequest;
import com.example.taskmanagement.Dto.RagAskResponse;
import com.example.taskmanagement.Service.RagService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rag")
@RequiredArgsConstructor
public class RagController {

    private final RagService ragService;

    @PostMapping("/ask")
    public ResponseEntity<RagAskResponse> askQuestion(@RequestBody RagAskRequest request) {
        return ResponseEntity.ok(ragService.askQuestion(request.getQuestion()));
    }
}
