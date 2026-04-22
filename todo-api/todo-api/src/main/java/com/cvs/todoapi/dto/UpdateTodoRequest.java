package com.cvs.todoapi.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateTodoRequest {

    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    private String description;

    private Boolean completed;
}
