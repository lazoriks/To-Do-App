import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Todo } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';
import { TodoForm } from '../todo-form/todo-form';

type Filter = 'all' | 'active' | 'completed';

@Component({
  selector: 'app-todo-list',
  imports: [TodoForm],
  templateUrl: './todo-list.html',
  styleUrl: './todo-list.css'
})
export class TodoList implements OnInit {
  private readonly todoService = inject(TodoService);

  todos = signal<Todo[]>([]);
  filter = signal<Filter>('all');
  showForm = signal(false);
  editingTodo = signal<Todo | null>(null);
  loading = signal(false);

  filtered = computed(() => {
    const f = this.filter();
    const all = this.todos();
    if (f === 'active') return all.filter(t => !t.completed);
    if (f === 'completed') return all.filter(t => t.completed);
    return all;
  });

  remaining = computed(() => this.todos().filter(t => !t.completed).length);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.todoService.getAll().subscribe({
      next: todos => { this.todos.set(todos); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  setFilter(f: Filter): void {
    this.filter.set(f);
  }

  openCreate(): void {
    this.editingTodo.set(null);
    this.showForm.set(true);
  }

  openEdit(todo: Todo): void {
    this.editingTodo.set(todo);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingTodo.set(null);
  }

  onSaved(): void {
    this.closeForm();
    this.load();
  }

  toggleComplete(todo: Todo): void {
    this.todoService.update(todo.id, { completed: !todo.completed }).subscribe({
      next: updated => {
        this.todos.update(list => list.map(t => t.id === updated.id ? updated : t));
      }
    });
  }

  delete(todo: Todo): void {
    this.todoService.delete(todo.id).subscribe({
      next: () => this.todos.update(list => list.filter(t => t.id !== todo.id))
    });
  }
}
