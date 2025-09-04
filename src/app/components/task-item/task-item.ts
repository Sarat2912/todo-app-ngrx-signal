import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Todo } from '../../models/todo.model';
import { TodoStore } from '../../store/todo.store';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-item.html',
  styleUrls: ['./task-item.scss']
})
export class TaskItemComponent implements OnInit {
  @Input() task!: Todo;
  store = inject(TodoStore);

  isEditing = false;
  editForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.editForm = this.createEditForm();
  }

  ngOnInit() {
    this.editForm = this.createEditForm();
  }

  private createEditForm(): FormGroup {
    return this.fb.group({
      title: [this.task?.title || '', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]],
      description: [this.task?.description || '', [
        Validators.maxLength(500)
      ]]
    });
  }

  onEdit() {
    this.isEditing = true;
    this.editForm.patchValue({
      title: this.task.title,
      description: this.task.description
    });
  }

  onSaveEdit() {
    if (this.editForm.valid) {
      const formValue = this.editForm.value;
      const updatedTask: Todo = {
        ...this.task,
        title: formValue.title.trim(),
        description: formValue.description.trim(),
        updatedAt: new Date()
      };
      
      this.store.updateTodo(this.task.id, updatedTask)
      this.isEditing = false;
    }
  }

  onCancelEdit() {
    this.isEditing = false;
    this.editForm.reset();
  }

  onDelete() {
    if (confirm('Are you sure you want to delete this task?')) {
      this.store.deleteTodo(this.task.id);
    }
  }

  getFormattedDate(date: Date): string {
    if (!date) return '';
    const taskDate = new Date(date);
    return taskDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return !!(field?.touched && field?.errors);
  }

  getFieldError(fieldName: string): string | null {
    const field = this.editForm.get(fieldName);
    
    if (field?.touched && field?.errors) {
      if (field.errors['required']) {
        return 'Title is required';
      }
      if (field.errors['minlength']) {
        return `Title must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
      if (field.errors['maxlength']) {
        const maxLength = field.errors['maxlength'].requiredLength;
        return `${fieldName === 'title' ? 'Title' : 'Description'} cannot exceed ${maxLength} characters`;
      }
    }
    
    return null;
  }
}
