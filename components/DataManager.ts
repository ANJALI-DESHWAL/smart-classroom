// Comprehensive data management system for the smart classroom scheduler
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  password?: string;
  grade?: string; // For students
  subjects?: string[]; // For teachers - subjects they can teach
  enrolledSubjects?: string[]; // For students
}

export interface Classroom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  location?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  description?: string;
}

export interface Schedule {
  id: string;
  subjectId: string;
  teacherId: string;
  classroomId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  students: string[];
  semester?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  teacherId: string;
  dueDate: string;
  maxGrade: number;
  createdAt: string;
  status: 'active' | 'archived';
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  content: string;
  fileName?: string;
  grade?: number;
  feedback?: string;
  status: 'submitted' | 'graded' | 'late';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  scheduleId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  markedBy: string;
  notes?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  assignmentId?: string;
  value: number;
  maxValue: number;
  type: 'assignment' | 'exam' | 'quiz' | 'project';
  date: string;
  teacherId: string;
}

class DataManager {
  private static instance: DataManager;
  
  private constructor() {
    this.initializeDefaultData();
  }

  public static getInstance(): DataManager {
    if (!DataManager.instance) {
      DataManager.instance = new DataManager();
    }
    return DataManager.instance;
  }

  private initializeDefaultData(): void {
    // Initialize with default data if localStorage is empty
    if (!localStorage.getItem('users')) {
      this.setUsers(this.getDefaultUsers());
    }
    if (!localStorage.getItem('subjects')) {
      this.setSubjects(this.getDefaultSubjects());
    }
    if (!localStorage.getItem('classrooms')) {
      this.setClassrooms(this.getDefaultClassrooms());
    }
    if (!localStorage.getItem('schedules')) {
      this.setSchedules(this.getDefaultSchedules());
    }
    if (!localStorage.getItem('assignments')) {
      this.setAssignments(this.getDefaultAssignments());
    }
    if (!localStorage.getItem('submissions')) {
      this.setSubmissions(this.getDefaultSubmissions());
    }
    if (!localStorage.getItem('attendance')) {
      this.setAttendance(this.getDefaultAttendance());
    }
    if (!localStorage.getItem('grades')) {
      this.setGrades(this.getDefaultGrades());
    }
  }

  // User Management
  getUsers(): User[] {
    return JSON.parse(localStorage.getItem('users') || '[]');
  }

  setUsers(users: User[]): void {
    localStorage.setItem('users', JSON.stringify(users));
  }

  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.setUsers(users);
  }

  updateUser(userId: string, updatedUser: Partial<User>): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updatedUser };
      this.setUsers(users);
    }
  }

  deleteUser(userId: string): void {
    const users = this.getUsers();
    this.setUsers(users.filter(u => u.id !== userId));
  }

  getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  getUsersByRole(role: 'admin' | 'teacher' | 'student'): User[] {
    return this.getUsers().filter(u => u.role === role);
  }

  // Subject Management
  getSubjects(): Subject[] {
    return JSON.parse(localStorage.getItem('subjects') || '[]');
  }

  setSubjects(subjects: Subject[]): void {
    localStorage.setItem('subjects', JSON.stringify(subjects));
  }

  addSubject(subject: Subject): void {
    const subjects = this.getSubjects();
    subjects.push(subject);
    this.setSubjects(subjects);
  }

  updateSubject(subjectId: string, updatedSubject: Partial<Subject>): void {
    const subjects = this.getSubjects();
    const index = subjects.findIndex(s => s.id === subjectId);
    if (index !== -1) {
      subjects[index] = { ...subjects[index], ...updatedSubject };
      this.setSubjects(subjects);
    }
  }

  deleteSubject(subjectId: string): void {
    const subjects = this.getSubjects();
    this.setSubjects(subjects.filter(s => s.id !== subjectId));
  }

  // Classroom Management
  getClassrooms(): Classroom[] {
    return JSON.parse(localStorage.getItem('classrooms') || '[]');
  }

  setClassrooms(classrooms: Classroom[]): void {
    localStorage.setItem('classrooms', JSON.stringify(classrooms));
  }

  addClassroom(classroom: Classroom): void {
    const classrooms = this.getClassrooms();
    classrooms.push(classroom);
    this.setClassrooms(classrooms);
  }

  updateClassroom(classroomId: string, updatedClassroom: Partial<Classroom>): void {
    const classrooms = this.getClassrooms();
    const index = classrooms.findIndex(c => c.id === classroomId);
    if (index !== -1) {
      classrooms[index] = { ...classrooms[index], ...updatedClassroom };
      this.setClassrooms(classrooms);
    }
  }

  deleteClassroom(classroomId: string): void {
    const classrooms = this.getClassrooms();
    this.setClassrooms(classrooms.filter(c => c.id !== classroomId));
  }

  // Schedule Management
  getSchedules(): Schedule[] {
    return JSON.parse(localStorage.getItem('schedules') || '[]');
  }

  setSchedules(schedules: Schedule[]): void {
    localStorage.setItem('schedules', JSON.stringify(schedules));
  }

  addSchedule(schedule: Schedule): void {
    const schedules = this.getSchedules();
    schedules.push(schedule);
    this.setSchedules(schedules);
  }

  updateSchedule(scheduleId: string, updatedSchedule: Partial<Schedule>): void {
    const schedules = this.getSchedules();
    const index = schedules.findIndex(s => s.id === scheduleId);
    if (index !== -1) {
      schedules[index] = { ...schedules[index], ...updatedSchedule };
      this.setSchedules(schedules);
    }
  }

  deleteSchedule(scheduleId: string): void {
    const schedules = this.getSchedules();
    this.setSchedules(schedules.filter(s => s.id !== scheduleId));
  }

  getSchedulesByTeacher(teacherId: string): Schedule[] {
    return this.getSchedules().filter(s => s.teacherId === teacherId);
  }

  getSchedulesByStudent(studentId: string): Schedule[] {
    return this.getSchedules().filter(s => s.students.includes(studentId));
  }

  // Assignment Management
  getAssignments(): Assignment[] {
    return JSON.parse(localStorage.getItem('assignments') || '[]');
  }

  setAssignments(assignments: Assignment[]): void {
    localStorage.setItem('assignments', JSON.stringify(assignments));
  }

  addAssignment(assignment: Assignment): void {
    const assignments = this.getAssignments();
    assignments.push(assignment);
    this.setAssignments(assignments);
  }

  updateAssignment(assignmentId: string, updatedAssignment: Partial<Assignment>): void {
    const assignments = this.getAssignments();
    const index = assignments.findIndex(a => a.id === assignmentId);
    if (index !== -1) {
      assignments[index] = { ...assignments[index], ...updatedAssignment };
      this.setAssignments(assignments);
    }
  }

  deleteAssignment(assignmentId: string): void {
    const assignments = this.getAssignments();
    this.setAssignments(assignments.filter(a => a.id !== assignmentId));
  }

  getAssignmentsByTeacher(teacherId: string): Assignment[] {
    return this.getAssignments().filter(a => a.teacherId === teacherId);
  }

  getAssignmentsBySubject(subjectId: string): Assignment[] {
    return this.getAssignments().filter(a => a.subjectId === subjectId);
  }

  // Assignment Submission Management
  getSubmissions(): AssignmentSubmission[] {
    return JSON.parse(localStorage.getItem('submissions') || '[]');
  }

  setSubmissions(submissions: AssignmentSubmission[]): void {
    localStorage.setItem('submissions', JSON.stringify(submissions));
  }

  addSubmission(submission: AssignmentSubmission): void {
    const submissions = this.getSubmissions();
    submissions.push(submission);
    this.setSubmissions(submissions);
  }

  updateSubmission(submissionId: string, updatedSubmission: Partial<AssignmentSubmission>): void {
    const submissions = this.getSubmissions();
    const index = submissions.findIndex(s => s.id === submissionId);
    if (index !== -1) {
      submissions[index] = { ...submissions[index], ...updatedSubmission };
      this.setSubmissions(submissions);
    }
  }

  getSubmissionsByStudent(studentId: string): AssignmentSubmission[] {
    return this.getSubmissions().filter(s => s.studentId === studentId);
  }

  getSubmissionsByAssignment(assignmentId: string): AssignmentSubmission[] {
    return this.getSubmissions().filter(s => s.assignmentId === assignmentId);
  }

  getSubmissionByStudentAndAssignment(studentId: string, assignmentId: string): AssignmentSubmission | undefined {
    return this.getSubmissions().find(s => s.studentId === studentId && s.assignmentId === assignmentId);
  }

  // Attendance Management
  getAttendance(): AttendanceRecord[] {
    return JSON.parse(localStorage.getItem('attendance') || '[]');
  }

  setAttendance(attendance: AttendanceRecord[]): void {
    localStorage.setItem('attendance', JSON.stringify(attendance));
  }

  addAttendanceRecord(record: AttendanceRecord): void {
    const attendance = this.getAttendance();
    // Remove existing record for same student, schedule, and date
    const filtered = attendance.filter(a => 
      !(a.studentId === record.studentId && a.scheduleId === record.scheduleId && a.date === record.date)
    );
    filtered.push(record);
    this.setAttendance(filtered);
  }

  getAttendanceByStudent(studentId: string): AttendanceRecord[] {
    return this.getAttendance().filter(a => a.studentId === studentId);
  }

  getAttendanceBySchedule(scheduleId: string): AttendanceRecord[] {
    return this.getAttendance().filter(a => a.scheduleId === scheduleId);
  }

  getAttendanceByDate(date: string): AttendanceRecord[] {
    return this.getAttendance().filter(a => a.date === date);
  }

  // Grade Management
  getGrades(): Grade[] {
    return JSON.parse(localStorage.getItem('grades') || '[]');
  }

  setGrades(grades: Grade[]): void {
    localStorage.setItem('grades', JSON.stringify(grades));
  }

  addGrade(grade: Grade): void {
    const grades = this.getGrades();
    grades.push(grade);
    this.setGrades(grades);
  }

  updateGrade(gradeId: string, updatedGrade: Partial<Grade>): void {
    const grades = this.getGrades();
    const index = grades.findIndex(g => g.id === gradeId);
    if (index !== -1) {
      grades[index] = { ...grades[index], ...updatedGrade };
      this.setGrades(grades);
    }
  }

  getGradesByStudent(studentId: string): Grade[] {
    return this.getGrades().filter(g => g.studentId === studentId);
  }

  getGradesBySubject(subjectId: string): Grade[] {
    return this.getGrades().filter(g => g.subjectId === subjectId);
  }

  // Utility Methods
  generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Default Data
  private getDefaultUsers(): User[] {
    return [
      {
        id: 'admin1',
        name: 'System Administrator',
        email: 'admin@school.edu',
        role: 'admin',
        password: 'admin123'
      },
      {
        id: 'teacher1',
        name: 'Prof. Michael Chen',
        email: 'mchen@school.edu',
        role: 'teacher',
        password: 'teacher123',
        subjects: ['1', '2']
      },
      {
        id: 'teacher2',
        name: 'Dr. Lisa Park',
        email: 'lpark@school.edu',
        role: 'teacher',
        password: 'teacher123',
        subjects: ['3']
      },
      {
        id: 'student1',
        name: 'Emma Wilson',
        email: 'emma@school.edu',
        role: 'student',
        password: 'student123',
        grade: '10th',
        enrolledSubjects: ['1', '2']
      },
      {
        id: 'student2',
        name: 'James Smith',
        email: 'james@school.edu',
        role: 'student',
        password: 'student123',
        grade: '10th',
        enrolledSubjects: ['1', '3']
      },
      {
        id: 'student3',
        name: 'Sofia Rodriguez',
        email: 'sofia@school.edu',
        role: 'student',
        password: 'student123',
        grade: '11th',
        enrolledSubjects: ['2', '3']
      }
    ];
  }

  private getDefaultSubjects(): Subject[] {
    return [
      {
        id: '1',
        name: 'Mathematics',
        code: 'MATH101',
        credits: 3,
        description: 'Introduction to Calculus and Algebra'
      },
      {
        id: '2',
        name: 'Physics',
        code: 'PHYS101',
        credits: 4,
        description: 'Fundamentals of Physics and Mechanics'
      },
      {
        id: '3',
        name: 'Chemistry',
        code: 'CHEM101',
        credits: 4,
        description: 'Basic Chemistry and Chemical Reactions'
      }
    ];
  }

  private getDefaultClassrooms(): Classroom[] {
    return [
      {
        id: '1',
        name: 'Room A101',
        capacity: 30,
        equipment: ['Projector', 'Whiteboard', 'Audio System'],
        location: 'Building A, Floor 1'
      },
      {
        id: '2',
        name: 'Lab B205',
        capacity: 25,
        equipment: ['Computers', 'Projector', 'Interactive Board'],
        location: 'Building B, Floor 2'
      },
      {
        id: '3',
        name: 'Lab C105',
        capacity: 20,
        equipment: ['Chemistry Equipment', 'Fume Hoods', 'Safety Equipment'],
        location: 'Building C, Floor 1'
      }
    ];
  }

  private getDefaultSchedules(): Schedule[] {
    return [
      {
        id: '1',
        subjectId: '1',
        teacherId: 'teacher1',
        classroomId: '1',
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '10:30',
        students: ['student1', 'student2'],
        semester: 'Fall 2025'
      },
      {
        id: '2',
        subjectId: '2',
        teacherId: 'teacher1',
        classroomId: '2',
        dayOfWeek: 'Tuesday',
        startTime: '11:00',
        endTime: '12:30',
        students: ['student1', 'student3'],
        semester: 'Fall 2025'
      },
      {
        id: '3',
        subjectId: '3',
        teacherId: 'teacher2',
        classroomId: '3',
        dayOfWeek: 'Wednesday',
        startTime: '14:00',
        endTime: '15:30',
        students: ['student2', 'student3'],
        semester: 'Fall 2025'
      }
    ];
  }

  private getDefaultAssignments(): Assignment[] {
    return [
      {
        id: '1',
        title: 'Calculus Problem Set 1',
        description: 'Complete exercises 1-20 from Chapter 3 covering derivatives and integrals',
        subjectId: '1',
        teacherId: 'teacher1',
        dueDate: '2025-10-15',
        maxGrade: 100,
        createdAt: '2025-10-01',
        status: 'active'
      },
      {
        id: '2',
        title: 'Physics Lab Report',
        description: 'Write a comprehensive report on the pendulum experiment including methodology, results, and analysis',
        subjectId: '2',
        teacherId: 'teacher1',
        dueDate: '2025-10-20',
        maxGrade: 100,
        createdAt: '2025-10-03',
        status: 'active'
      },
      {
        id: '3',
        title: 'Chemical Reactions Essay',
        description: 'Write a 1500-word essay on chemical bonding and molecular interactions',
        subjectId: '3',
        teacherId: 'teacher2',
        dueDate: '2025-10-12',
        maxGrade: 100,
        createdAt: '2025-09-28',
        status: 'active'
      }
    ];
  }

  private getDefaultSubmissions(): AssignmentSubmission[] {
    return [
      {
        id: '1',
        assignmentId: '2',
        studentId: 'student1',
        submittedAt: '2025-10-05T14:30:00Z',
        content: 'Physics lab report submitted on time with all required sections.',
        status: 'submitted'
      },
      {
        id: '2',
        assignmentId: '3',
        studentId: 'student3',
        submittedAt: '2025-10-10T16:45:00Z',
        content: 'Chemistry essay on chemical bonding completed.',
        grade: 85,
        feedback: 'Excellent analysis of molecular interactions. Well-structured essay.',
        status: 'graded'
      }
    ];
  }

  private getDefaultAttendance(): AttendanceRecord[] {
    return [
      {
        id: '1',
        studentId: 'student1',
        scheduleId: '1',
        date: '2025-10-07',
        status: 'present',
        markedBy: 'teacher1'
      },
      {
        id: '2',
        studentId: 'student2',
        scheduleId: '1',
        date: '2025-10-07',
        status: 'present',
        markedBy: 'teacher1'
      },
      {
        id: '3',
        studentId: 'student1',
        scheduleId: '2',
        date: '2025-10-01',
        status: 'present',
        markedBy: 'teacher1'
      },
      {
        id: '4',
        studentId: 'student3',
        scheduleId: '2',
        date: '2025-10-01',
        status: 'late',
        markedBy: 'teacher1'
      },
      {
        id: '5',
        studentId: 'student2',
        scheduleId: '3',
        date: '2025-09-25',
        status: 'absent',
        markedBy: 'teacher2'
      }
    ];
  }

  private getDefaultGrades(): Grade[] {
    return [
      {
        id: '1',
        studentId: 'student3',
        subjectId: '3',
        assignmentId: '3',
        value: 85,
        maxValue: 100,
        type: 'assignment',
        date: '2025-10-10',
        teacherId: 'teacher2'
      }
    ];
  }
}

export const dataManager = DataManager.getInstance();