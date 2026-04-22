package com.cvs.todoapi.service;

import com.cvs.todoapi.dto.CreateTodoRequest;
import com.cvs.todoapi.dto.TodoResponse;
import com.cvs.todoapi.dto.UpdateTodoRequest;

import java.util.List;

public interface TodoService {

    List<TodoResponse> findAll();

    List<TodoResponse> findByCompleted(boolean completed);

    TodoResponse findById(Long id);

    TodoResponse create(CreateTodoRequest request);

    TodoResponse update(Long id, UpdateTodoRequest request);

    void delete(Long id);
}
