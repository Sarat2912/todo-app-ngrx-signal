import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TodoStore } from './store/todo.store';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TaskListComponent } from './components/task-list/task-list';
import { TaskFormComponent } from './components/task-form/task-form';
import { TaskFilterComponent } from './components/task-filter/task-filter';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TaskListComponent,
    TaskFormComponent,
    TaskFilterComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private todoStore = inject(TodoStore);

  ngOnInit() {
    // Initialize the store by loading todos from local storage
    this.todoStore.loadTodos;
  }
}
