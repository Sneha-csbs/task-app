package com.example.taskmanagement.Dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RagAskResponse {
    private String answer;
    private List<String> sourceDocuments;
    private List<String> retrievedContext;
}
