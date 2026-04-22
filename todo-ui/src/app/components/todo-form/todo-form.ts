import { Component, inject, input, output, signal, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Todo, CreateTodoRequest, UpdateTodoRequest } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';

@Component({
  selector: 'app-todo-form',
  imports: [FormsModule],
  templateUrl: './todo-form.html',
  styleUrl: './todo-form.css'
})
export class TodoForm implements OnChanges {
  readonly editTodo = input<Todo | null>(null);
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  private readonly todoService = inject(TodoService);

  title = signal('');
  description = signal('');
  loading = signal(false);
  error = signal('');

  ngOnChanges(): void {
    const todo = this.editTodo();
    this.title.set(todo?.title ?? '');
    this.description.set(todo?.description ?? '');
    this.error.set('');
  }

  submit(): void {
    if (!this.title().trim()) {
      this.error.set('Title is required');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const todo = this.editTodo();

    if (todo) {
      const req: UpdateTodoRequest = {
        title: this.title().trim(),
        description: this.description().trim() || undefined
      };
      this.todoService.update(todo.id, req).subscribe({
        next: () => { this.loading.set(false); this.saved.emit(); },
        error: () => { this.loading.set(false); this.error.set('Failed to save'); }
      });
    } else {
      const req: CreateTodoRequest = {
        title: this.title().trim(),
        description: this.description().trim() || undefined
      };
      this.todoService.create(req).subscribe({
        next: () => { this.loading.set(false); this.saved.emit(); },
        error: () => { this.loading.set(false); this.error.set('Failed to create'); }
      });
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }

  setTitle(value: string): void { this.title.set(value); }
  setDescription(value: string): void { this.description.set(value); }
}
