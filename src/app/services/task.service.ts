import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Task, Priority, CreateTaskRequest, UpdateTaskRequest } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasks: Task[] = [];
  private tasksSubject = new BehaviorSubject<Task[]>([]);

  constructor() {
    this.initializeTasks();
  }

  private initializeTasks(): void {
    const sampleTasks: Task[] = [
      {
        id: '1',
        title: 'Compléter la documentation',
        description: 'Finaliser la documentation technique du projet',
        completed: false,
        priority: Priority.HIGH,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '2',
        title: 'Réviser le code',
        description: 'Réviser les pull requests en attente',
        completed: true,
        priority: Priority.MEDIUM,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        updatedAt: new Date()
      },
      {
        id: '3',
        title: 'Planifier la réunion',
        description: 'Organiser la réunion hebdomadaire avec l\'équipe',
        completed: false,
        priority: Priority.LOW,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    this.tasks = sampleTasks;
    this.tasksSubject.next([...this.tasks]);
  }

  getTasks(): Observable<Task[]> {
    return this.tasksSubject.asObservable();
  }

  getTaskById(id: string): Observable<Task | undefined> {
    const task = this.tasks.find(t => t.id === id);
    return of(task);
  }

  createTask(request: CreateTaskRequest): Observable<Task> {
    const newTask: Task = {
      id: this.generateId(),
      title: request.title,
      description: request.description,
      completed: false,
      priority: request.priority,
      dueDate: request.dueDate,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.tasks.push(newTask);
    this.tasksSubject.next([...this.tasks]);
    return of(newTask);
  }

  updateTask(id: string, request: UpdateTaskRequest): Observable<Task | null> {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
      return of(null);
    }

    this.tasks[taskIndex] = {
      ...this.tasks[taskIndex],
      ...request,
      updatedAt: new Date()
    };

    this.tasksSubject.next([...this.tasks]);
    return of(this.tasks[taskIndex]);
  }

  deleteTask(id: string): Observable<boolean> {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
      return of(false);
    }

    this.tasks.splice(taskIndex, 1);
    this.tasksSubject.next([...this.tasks]);
    return of(true);
  }

  toggleTaskComplete(id: string): Observable<Task | null> {
    const task = this.tasks.find(t => t.id === id);
    if (!task) {
      return of(null);
    }

    return this.updateTask(id, { completed: !task.completed });
  }

  getTasksByPriority(priority: Priority): Observable<Task[]> {
    const filteredTasks = this.tasks.filter(t => t.priority === priority);
    return of(filteredTasks);
  }

  getCompletedTasks(): Observable<Task[]> {
    const completedTasks = this.tasks.filter(t => t.completed);
    return of(completedTasks);
  }

  getPendingTasks(): Observable<Task[]> {
    const pendingTasks = this.tasks.filter(t => !t.completed);
    return of(pendingTasks);
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}
