import { Injectable, computed, inject } from "@angular/core";
import {
  signalStore,
  withState,
  withMethods,
  withComputed,
  patchState,
} from "@ngrx/signals";
import {
  Todo,
  CreateTodoDto,
  UpdateTodoDto,
  TodoFilter,
  TodoState,
} from "../models/todo.model";
import { LocalStorageService } from "../services/local-storage.service";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { pipe, switchMap, tap } from "rxjs";

const initialState: TodoState = {
  todos: [],
  filter: "all",
  loading: false,
  error: null,
};

export const TodoStore = signalStore(
  { providedIn: "root" },
  withState(initialState),
  withComputed((store) => ({
    // Computed selectors for filtered todos
    filteredTodos: computed(() => {
      const todos = store.todos();
      const filter = store.filter();

      switch (filter) {
        case "active":
          return todos.filter((todo) => !todo.completed);
        case "completed":
          return todos.filter((todo) => todo.completed);
        default:
          return todos;
      }
    }),

    // Statistics computed properties
    totalTodos: computed(() => store.todos().length),
    activeTodos: computed(
      () => store.todos().filter((todo) => !todo.completed).length,
    ),
    completedTodos: computed(
      () => store.todos().filter((todo) => todo.completed).length,
    ),

    // UI state helpers
    hasCompletedTodos: computed(() =>
      store.todos().some((todo) => todo.completed),
    ),
    isEmpty: computed(() => store.todos().length === 0),
  })),
  withMethods((store) => {
    const localStorageService = inject(LocalStorageService);

    return {
      // Load todos from local storage
    //   loadTodos: rxMethod<Todo[]>(pipe(
    //     switchMap( id => localStorageService.getTodos()),
    //     tap({
    //         next: (todos) => {
    //           patchState(store, { ...todos, loading: false, error: null });
    //         },
    //         error: (err) => {
    //           patchState(store, {
    //             loading: false,
    //             error: "Failed to load todos from storage",
    //           });
    //         },
    //     })
    //   )),
      loadTodos: () => {
        try {
          patchState(store, { loading: true, error: null });
          const savedTodos = localStorageService.getTodos();
          patchState(store, {
            todos: savedTodos,
            loading: false,
          });
        } catch (error) {
          patchState(store, {
            loading: false,
            error: "Failed to load todos from storage",
          });
        }
      },

      // Add a new todo
      addTodo: (createTodoDto: CreateTodoDto) => {
        try {
          patchState(store, { loading: true, error: null });

          const newTodo: Todo = {
            id: crypto.randomUUID(),
            title: createTodoDto.title.trim(),
            description: createTodoDto.description?.trim(),
            completed: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          const updatedTodos = [...store.todos(), newTodo];

          // Update state
          patchState(store, {
            todos: updatedTodos,
            loading: false,
          });

          // Persist to local storage
          localStorageService.saveTodos(updatedTodos);
        } catch (error) {
          patchState(store, {
            loading: false,
            error: "Failed to add todo",
          });
        }
      },

      // Update an existing todo
      updateTodo: (id: string, updateTodoDto: UpdateTodoDto) => {
        try {
          patchState(store, { loading: true, error: null });

          const updatedTodos = store.todos().map((todo) =>
            todo.id === id
              ? {
                  ...todo,
                  ...updateTodoDto,
                  title: updateTodoDto.title?.trim() ?? todo.title,
                  description:
                    updateTodoDto.description?.trim() ?? todo.description,
                  updatedAt: new Date(),
                }
              : todo,
          );

          patchState(store, {
            todos: updatedTodos,
            loading: false,
          });

          // Persist to local storage
          localStorageService.saveTodos(updatedTodos);
        } catch (error) {
          patchState(store, {
            loading: false,
            error: "Failed to update todo",
          });
        }
      },

      // Toggle todo completion status
      toggleTodo: (id: string) => {
        try {
          patchState(store, { loading: true, error: null });

          const updatedTodos = store.todos().map((todo) =>
            todo.id === id
              ? {
                  ...todo,
                  completed: !todo.completed,
                  updatedAt: new Date(),
                }
              : todo,
          );

          patchState(store, {
            todos: updatedTodos,
            loading: false,
          });

          // Persist to local storage
          localStorageService.saveTodos(updatedTodos);
        } catch (error) {
          patchState(store, {
            loading: false,
            error: "Failed to toggle todo",
          });
        }
      },

      // Delete a todo
      deleteTodo: (id: string) => {
        try {
          patchState(store, { loading: true, error: null });

          const updatedTodos = store.todos().filter((todo) => todo.id !== id);

          patchState(store, {
            todos: updatedTodos,
            loading: false,
          });

          // Persist to local storage
          localStorageService.saveTodos(updatedTodos);
        } catch (error) {
          patchState(store, {
            loading: false,
            error: "Failed to delete todo",
          });
        }
      },

      // Clear all completed todos
      clearCompleted: () => {
        try {
          patchState(store, { loading: true, error: null });

          const updatedTodos = store.todos().filter((todo) => !todo.completed);

          patchState(store, {
            todos: updatedTodos,
            loading: false,
          });

          // Persist to local storage
          localStorageService.saveTodos(updatedTodos);
        } catch (error) {
          patchState(store, {
            loading: false,
            error: "Failed to clear completed todos",
          });
        }
      },

      // Set filter
      setFilter: (filter: TodoFilter) => {
        patchState(store, { filter });
      },

      // Clear error
      clearError: () => {
        patchState(store, { error: null });
      },
    };
  }),
);
