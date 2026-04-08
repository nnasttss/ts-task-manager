const TaskStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const;

type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

const TaskPriority = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
} as const;

type TaskPriority = typeof TaskPriority[keyof typeof TaskPriority];

interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: Date;
  completedAt?: Date;
}

type CreateTaskDTO = Omit<Task, 'id' | 'createdAt' | 'completedAt'>;

type UpdateTaskDTO = Partial<Omit<Task, 'id'>>;

function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find(item => item.id === id);
}

function isTask(obj: any): obj is Task {
  return obj && 
    typeof obj.id === 'number' &&
    typeof obj.title === 'string' &&
    typeof obj.description === 'string' &&
    Object.values(TaskStatus).includes(obj.status) &&
    Object.values(TaskPriority).includes(obj.priority) &&
    obj.createdAt instanceof Date;
}

class TaskManager {
  private tasks: Task[] = [];
  private nextId: number = 1;

  constructor(initialTasks?: CreateTaskDTO[]) {
    if (initialTasks) {
      initialTasks.forEach(task => this.addTask(task));
    }
  }

  getAllTasks(): Task[] {
    return [...this.tasks];
  }

  getTaskById(id: number): Task | undefined {
    return findById(this.tasks, id);
  }

  addTask(taskData: CreateTaskDTO): Task {
    const newTask: Task = {
      ...taskData,
      id: this.nextId++,
      createdAt: new Date(),
      completedAt: undefined
    };
    this.tasks.push(newTask);
    return newTask;
  }

  updateTask(id: number, updates: UpdateTaskDTO): Task | null {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
      console.error(`Помилка: Задачу з id ${id} не знайдено`);
      return null;
    }

    const oldTask = this.tasks[taskIndex];
    const updatedTask: Task = {
      ...oldTask,
      ...updates,
      completedAt: updates.status === TaskStatus.COMPLETED && oldTask.status !== TaskStatus.COMPLETED 
        ? new Date() 
        : oldTask.completedAt
    };
    
    this.tasks[taskIndex] = updatedTask;
    console.log(`Задачу з id ${id} успішно оновлено`);
    return updatedTask;
  }

  deleteTask(id: number): boolean {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
      console.error(`Помилка: Неможливо видалити - задачу з id ${id} не знайдено`);
      return false;
    }
    
    this.tasks.splice(taskIndex, 1);
    console.log(`Задачу з id ${id} успішно видалено`);
    return true;
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  getTasksByPriority(priority: TaskPriority): Task[] {
    return this.tasks.filter(task => task.priority === priority);
  }

  filterTasks(criteria: Partial<Pick<Task, 'status' | 'priority'>>): Task[] {
    return this.tasks.filter(task => {
      let match = true;
      if (criteria.status !== undefined) {
        match = match && task.status === criteria.status;
      }
      if (criteria.priority !== undefined) {
        match = match && task.priority === criteria.priority;
      }
      return match;
    });
  }

  getStatistics() {
    return {
      total: this.tasks.length,
      pending: this.getTasksByStatus(TaskStatus.PENDING).length,
      inProgress: this.getTasksByStatus(TaskStatus.IN_PROGRESS).length,
      completed: this.getTasksByStatus(TaskStatus.COMPLETED).length,
      cancelled: this.getTasksByStatus(TaskStatus.CANCELLED).length,
      highPriority: this.getTasksByPriority(TaskPriority.HIGH).length,
      urgentPriority: this.getTasksByPriority(TaskPriority.URGENT).length
    };
  }
}

function printTasks(tasks: Task[], title: string = 'Список задач') {
  console.log(`\n📋 ${title} (${tasks.length} задач):`);
  console.log('═'.repeat(70));
  
  if (tasks.length === 0) {
    console.log('  Немає задач');
    return;
  }
  
  tasks.forEach(task => {
    const statusIcon = 
      task.status === TaskStatus.COMPLETED ? '✅' :
      task.status === TaskStatus.IN_PROGRESS ? '🔄' :
      task.status === TaskStatus.CANCELLED ? '❌' : '⏳';
    
    const priorityColor = 
      task.priority === TaskPriority.URGENT ? '🔴' :
      task.priority === TaskPriority.HIGH ? '🟠' :
      task.priority === TaskPriority.MEDIUM ? '🟡' : '🟢';
    
    console.log(`\n  ${statusIcon} [${task.id}] ${task.title}`);
    console.log(`     ${priorityColor} Пріоритет: ${(task.priority as string).toUpperCase()}`);
    console.log(`     📝 ${task.description}`);
    console.log(`     📅 Створено: ${task.createdAt.toLocaleDateString()}`);
    if (task.completedAt) {
      console.log(`     ✅ Завершено: ${task.completedAt.toLocaleDateString()}`);
    }
  });
  console.log('\n' + '═'.repeat(70));
}

function printStatistics(stats: any) {
  console.log('\n📊 СТАТИСТИКА:');
  console.log(`   Загалом: ${stats.total}`);
  console.log(`   ⏳ Очікує: ${stats.pending}`);
  console.log(`   🔄 В процесі: ${stats.inProgress}`);
  console.log(`   ✅ Завершено: ${stats.completed}`);
  console.log(`   ❌ Скасовано: ${stats.cancelled}`);
  console.log(`   🔴 Високий пріоритет: ${stats.highPriority}`);
  console.log(`   🔴 Термінові: ${stats.urgentPriority}`);
}

const initialTasks: CreateTaskDTO[] = [
  {
    title: 'Вивчити TypeScript',
    description: 'Пройти курс з TypeScript, зробити всі завдання',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH
  },
  {
    title: 'Написати лабораторну роботу',
    description: 'Реалізувати менеджер задач з типізацією',
    status: TaskStatus.PENDING,
    priority: TaskPriority.URGENT
  },
  {
    title: 'Підготувати презентацію',
    description: 'Підготувати слайди для захисту проекту',
    status: TaskStatus.PENDING,
    priority: TaskPriority.MEDIUM
  },
  {
    title: 'Здати практичну роботу',
    description: 'Відправити посилання на GitHub викладачу',
    status: TaskStatus.PENDING,
    priority: TaskPriority.HIGH
  },
  {
    title: 'Вивчити Angular',
    description: 'Пройти туторіал Angular',
    status: TaskStatus.COMPLETED,
    priority: TaskPriority.MEDIUM
  },
  {
    title: 'Налаштувати Git',
    description: 'Налаштувати SSH ключі та підключити до GitHub',
    status: TaskStatus.COMPLETED,
    priority: TaskPriority.LOW
  },
  {
    title: 'Повторити RxJS',
    description: 'Освоїти combineLatest, switchMap, BehaviorSubject',
    status: TaskStatus.PENDING,
    priority: TaskPriority.HIGH
  },
  {
    title: 'Створити портфоліо',
    description: 'Зібрати всі проекти в одному місці',
    status: TaskStatus.PENDING,
    priority: TaskPriority.MEDIUM
  },
  {
    title: 'Пройти співбесіду',
    description: 'Підготуватися до технічної співбесіди',
    status: TaskStatus.PENDING,
    priority: TaskPriority.URGENT
  }
];

console.clear();
console.log('🎯 МЕНЕДЖЕР ЗАДАЧ НА TYPESCRIPT');
console.log('='.repeat(70));

const taskManager = new TaskManager(initialTasks);

printTasks(taskManager.getAllTasks(), 'ВСІ ЗАДАЧІ');
printStatistics(taskManager.getStatistics());

console.log('\n📌 ДОДАВАННЯ НОВОЇ ЗАДАЧІ:');
const newTask = taskManager.addTask({
  title: 'Повторити Generics в TypeScript',
  description: 'Розібратися з generic-функціями та типами',
  status: TaskStatus.PENDING,
  priority: TaskPriority.HIGH
});
console.log(`   Додано задачу: "${newTask.title}" (id: ${newTask.id})`);

console.log('\n✏️ ОНОВЛЕННЯ ЗАДАЧІ (id=1):');
taskManager.updateTask(1, {
  status: TaskStatus.COMPLETED,
  priority: TaskPriority.MEDIUM
});

console.log('\n⚠️ СПРОБА ОНОВИТИ НЕІСНУЮЧУ ЗАДАЧУ:');
taskManager.updateTask(999, { status: TaskStatus.COMPLETED });

console.log('\n🗑️ ВИДАЛЕННЯ ЗАДАЧІ (id=6):');
taskManager.deleteTask(6);

console.log('\n⚠️ СПРОБА ВИДАЛИТИ НЕІСНУЮЧУ ЗАДАЧУ:');
taskManager.deleteTask(999);

console.log('\n🔍 ФІЛЬТРАЦІЯ ЗА СТАТУСОМ (COMPLETED):');
const completedTasks = taskManager.getTasksByStatus(TaskStatus.COMPLETED);
printTasks(completedTasks, 'Завершені задачі');

console.log('\n🔍 ФІЛЬТРАЦІЯ ЗА ПРІОРИТЕТОМ (URGENT):');
const urgentTasks = taskManager.getTasksByPriority(TaskPriority.URGENT);
printTasks(urgentTasks, 'Термінові задачі');

console.log('\n🔍 КОМБІНОВАНА ФІЛЬТРАЦІЯ (HIGH PRIORITY + PENDING):');
const highPriorityPending = taskManager.filterTasks({
  status: TaskStatus.PENDING,
  priority: TaskPriority.HIGH
});
printTasks(highPriorityPending, 'Очікують + Високий пріоритет');

console.log('\n🔍 ПОШУК ЗА ID (generic findById):');
const taskById = taskManager.getTaskById(2);
if (taskById) {
  console.log(`   Знайдено: ${taskById.title}`);
} else {
  console.log('   Задачу не знайдено');
}

printStatistics(taskManager.getStatistics());

console.log('\n🛡️ ДЕМОНСТРАЦІЯ TYPE GUARD:');
const testObj = { id: 1, title: 'Test', description: 'Test', status: TaskStatus.PENDING, priority: TaskPriority.LOW, createdAt: new Date() };
console.log(`   Чи є testObj задачею? ${isTask(testObj) ? 'Так' : 'Ні'}`);
console.log(`   Чи є {name: 'test'} задачею? ${isTask({ name: 'test' }) ? 'Так' : 'Ні'}`);

console.log('\n' + '='.repeat(70));
console.log('✨ ПРОГРАМА УСПІШНО ВИКОНАЛА ВСІ ОПЕРАЦІЇ!');