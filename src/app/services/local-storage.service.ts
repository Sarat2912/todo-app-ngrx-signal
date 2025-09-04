import { Injectable } from '@angular/core';
import { Todo } from '../models/todo.model';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  private readonly STORAGE_KEY = 'todo-app-tasks';

  /**
   * Get todos from local storage
   */
  getTodos(): Todo[] {
    try {
      const todosJson = localStorage.getItem(this.STORAGE_KEY);
      if (!todosJson) {
        return [];
      }

      const todos = JSON.parse(todosJson);
      
      // Convert date strings back to Date objects
      return todos.map((todo: any) => ({
        ...todo,
        createdAt: new Date(todo.createdAt),
        updatedAt: new Date(todo.updatedAt)
      }));
    } catch (error) {
      console.error('Error loading todos from localStorage:', error);
      return [];
    }
  }

  /**
   * Save todos to local storage
   */
  saveTodos(todos: Todo[]): void {
    try {
      const todosJson = JSON.stringify(todos);
      localStorage.setItem(this.STORAGE_KEY, todosJson);
    } catch (error) {
      console.error('Error saving todos to localStorage:', error);
      throw new Error('Failed to save todos to local storage');
    }
  }

  /**
   * Clear all todos from local storage
   */
  clearTodos(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing todos from localStorage:', error);
      throw new Error('Failed to clear todos from local storage');
    }
  }

  /**
   * Check if local storage is available
   */
  isStorageAvailable(): boolean {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}
