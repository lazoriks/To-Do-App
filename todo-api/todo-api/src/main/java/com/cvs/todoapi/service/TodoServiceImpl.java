package com.cvs.todoapi.service;

import com.cvs.todoapi.dto.CreateTodoRequest;
import com.cvs.todoapi.dto.TodoResponse;
import com.cvs.todoapi.dto.UpdateTodoRequest;
import com.cvs.todoapi.entity.Todo;
import com.cvs.todoapi.exception.TodoNotFoundException;
import com.cvs.todoapi.mapper.TodoMapper;
import com.cvs.todoapi.repository.TodoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TodoServiceImpl implements TodoService {

    private final TodoRepository todoRepository;
    private final TodoMapper todoMapper;

    @Override
    public List<TodoResponse> findAll() {
        return todoRepository.findAll().stream()
                .map(todoMapper::toResponse)
                .toList();
    }

    @Override
    public List<TodoResponse> findByCompleted(boolean completed) {
        return todoRepository.findByCompleted(completed).stream()
                .map(todoMapper::toResponse)
                .toList();
    }

    @Override
    public TodoResponse findById(Long id) {
        Todo todo = todoRepository.findById(id)
                .orElseThrow(() -> new TodoNotFoundException(id));
        return todoMapper.toResponse(todo);
    }

    @Override
    @Transactional
    public TodoResponse create(CreateTodoRequest request) {
        Todo todo = todoMapper.toEntity(request);
        return todoMapper.toResponse(todoRepository.save(todo));
    }

    @Override
    @Transactional
    public TodoResponse update(Long id, UpdateTodoRequest request) {
        Todo todo = todoRepository.findById(id)
                .orElseThrow(() -> new TodoNotFoundException(id));

        if (request.getTitle() != null) {
            todo.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            todo.setDescription(request.getDescription());
        }
        if (request.getCompleted() != null) {
            todo.setCompleted(request.getCompleted());
        }

        return todoMapper.toResponse(todoRepository.save(todo));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        if (!todoRepository.existsById(id)) {
            throw new TodoNotFoundException(id);
        }
        todoRepository.deleteById(id);
    }
}
