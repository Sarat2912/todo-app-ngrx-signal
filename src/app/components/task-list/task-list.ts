import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TaskItemComponent } from '../task-item/task-item';
import { Todo, TodoState } from '../../models/todo.model';
import { TodoStore } from '../../store/todo.store';
import { LocalStorageService } from '../../services/local-storage.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TaskItemComponent],
  templateUrl: './task-list.html',
  styleUrls: ['./task-list.scss']
})
export class TaskListComponent {

  store = inject(TodoStore);
  constructor(
    private storageService: LocalStorageService
  ) {
  }


  onTaskToggle(task: Todo) {
    this.store.toggleTodo(task.id)
  }

  onTaskUpdate(task: Todo) {
    this.store.updateTodo(task.id, task)
  }

  onTaskDelete(taskId: string) {
    this.store.deleteTodo(taskId);
  }

  onClearCompleted() {
    this.store.clearCompleted();
  }

  trackByTaskId(index: number, task: Todo): string {
    return task.id;
  }
}
