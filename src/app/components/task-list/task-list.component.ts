import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Task, Priority } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit {
  tasks$: Observable<Task[]>;
  selectedFilter: 'all' | 'completed' | 'pending' = 'all';
  selectedPriority: Priority | 'all' = 'all';
  Priority = Priority;

  constructor(private taskService: TaskService) {
    this.tasks$ = this.taskService.getTasks();
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    switch (this.selectedFilter) {
      case 'completed':
        this.tasks$ = this.taskService.getCompletedTasks();
        break;
      case 'pending':
        this.tasks$ = this.taskService.getPendingTasks();
        break;
      default:
        this.tasks$ = this.taskService.getTasks();
    }
  }

  onFilterChange(filter: 'all' | 'completed' | 'pending'): void {
    this.selectedFilter = filter;
    this.loadTasks();
  }

  onPriorityChange(priority: Priority | 'all'): void {
    this.selectedPriority = priority;
    if (priority === 'all') {
      this.loadTasks();
    } else {
      this.tasks$ = this.taskService.getTasksByPriority(priority);
    }
  }

  toggleTaskComplete(taskId: string): void {
    this.taskService.toggleTaskComplete(taskId).subscribe();
  }

  deleteTask(taskId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      this.taskService.deleteTask(taskId).subscribe();
    }
  }

  getPriorityClass(priority: Priority): string {
    switch (priority) {
      case Priority.HIGH:
        return 'priority-high';
      case Priority.MEDIUM:
        return 'priority-medium';
      case Priority.LOW:
        return 'priority-low';
      default:
        return '';
    }
  }

  getPriorityLabel(priority: Priority): string {
    switch (priority) {
      case Priority.HIGH:
        return 'Haute';
      case Priority.MEDIUM:
        return 'Moyenne';
      case Priority.LOW:
        return 'Basse';
      default:
        return '';
    }
  }

  isOverdue(dueDate: Date | undefined): boolean {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  }

  formatDate(date: Date | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR');
  }
}
