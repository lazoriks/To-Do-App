import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Todo, CreateTodoRequest, UpdateTodoRequest } from '../models/todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/todos';

  getAll(completed?: boolean): Observable<Todo[]> {
    let params = new HttpParams();
    if (completed !== undefined) {
      params = params.set('completed', String(completed));
    }
    return this.http.get<Todo[]>(this.base, { params });
  }

  getById(id: number): Observable<Todo> {
    return this.http.get<Todo>(`${this.base}/${id}`);
  }

  create(request: CreateTodoRequest): Observable<Todo> {
    return this.http.post<Todo>(this.base, request);
  }

  update(id: number, request: UpdateTodoRequest): Observable<Todo> {
    return this.http.put<Todo>(`${this.base}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
