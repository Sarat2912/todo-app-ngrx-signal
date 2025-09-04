import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { TodoFilter, TodoState } from '../../models/todo.model';
import { TodoStore } from '../../store/todo.store';

interface FilterOption {
  value: TodoFilter;
  label: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-task-filter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-filter.html',
  styleUrls: ['./task-filter.scss']
})
export class TaskFilterComponent {
  
  filterOptions: FilterOption[] = [
    {
      value: 'all',
      label: 'All Tasks',
      icon: 'fas fa-list',
      description: 'Show all tasks'
    },
    {
      value: 'active',
      label: 'Active',
      icon: 'fas fa-circle',
      description: 'Show incomplete tasks'
    },
    {
      value: 'completed',
      label: 'Completed',
      icon: 'fas fa-check-circle',
      description: 'Show completed tasks'
    }
  ];

  store = inject(TodoStore);

  onFilterChange(filter: TodoFilter) {
    this.store.setFilter(filter);
  }

  isFilterActive(filter: TodoFilter, currentFilter: TodoFilter): boolean {
    return filter === currentFilter;
  }

  getCurrentFilterLabel(filter: TodoFilter): string {
    const option = this.filterOptions.find(opt => opt.value === filter);
    return option ? option.label : 'All Tasks';
  }
}
