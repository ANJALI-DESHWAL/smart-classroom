import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Calendar, Clock, BookOpen, LogOut, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { TimetableView } from './TimetableView';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
}

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

interface Schedule {
  id: string;
  subjectId: string;
  teacherId: string;
  classroomId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  students: string[];
}

interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
  subjects: string[];
}

interface Classroom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  teacherId: string;
  dueDate: string;
  submittedAt?: string;
  grade?: number;
  status: 'pending' | 'submitted' | 'graded';
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  scheduleId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
}

export function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - student's enrolled subjects and schedules
  const subjects = [
    { id: '1', name: 'Mathematics', code: 'MATH101', credits: 3 },
    { id: '2', name: 'Physics', code: 'PHYS101', credits: 4 },
    { id: '3', name: 'Chemistry', code: 'CHEM101', credits: 4 }
  ];

  const teachers = [
    { id: '1', name: 'Prof. Michael Chen', email: 'mchen@school.edu', subjects: ['1', '2'] },
    { id: '2', name: 'Dr. Lisa Park', email: 'lpark@school.edu', subjects: ['3'] }
  ];

  const classrooms = [
    { id: '1', name: 'Room A101', capacity: 30, equipment: ['Projector', 'Whiteboard'] },
    { id: '2', name: 'Lab B205', capacity: 25, equipment: ['Computers', 'Projector'] },
    { id: '3', name: 'Lab C105', capacity: 20, equipment: ['Chemistry Equipment'] }
  ];

  // Student's schedules (classes they're enrolled in)
  const mySchedules = [
    {
      id: '1',
      subjectId: '1',
      teacherId: '1',
      classroomId: '1',
      dayOfWeek: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      students: [user.id, '2', '3']
    },
    {
      id: '2',
      subjectId: '2',
      teacherId: '1',
      classroomId: '2',
      dayOfWeek: 'Tuesday',
      startTime: '11:00',
      endTime: '12:30',
      students: [user.id, '3', '4']
    },
    {
      id: '3',
      subjectId: '3',
      teacherId: '2',
      classroomId: '3',
      dayOfWeek: 'Wednesday',
      startTime: '14:00',
      endTime: '15:30',
      students: [user.id, '2', '5']
    },
    {
      id: '4',
      subjectId: '1',
      teacherId: '1',
      classroomId: '1',
      dayOfWeek: 'Thursday',
      startTime: '10:00',
      endTime: '11:30',
      students: [user.id, '2', '3']
    },
    {
      id: '5',
      subjectId: '2',
      teacherId: '1',
      classroomId: '2',
      dayOfWeek: 'Friday',
      startTime: '09:00',
      endTime: '10:30',
      students: [user.id, '3', '4']
    }
  ];

  const assignments = [
    {
      id: '1',
      title: 'Calculus Problem Set 1',
      description: 'Complete exercises 1-20 from Chapter 3',
      subjectId: '1',
      teacherId: '1',
      dueDate: '2025-10-15',
      status: 'pending' as const
    },
    {
      id: '2',
      title: 'Physics Lab Report',
      description: 'Write a report on the pendulum experiment',
      subjectId: '2',
      teacherId: '1',
      dueDate: '2025-10-20',
      submittedAt: '2025-10-05',
      status: 'submitted' as const
    },
    {
      id: '3',
      title: 'Chemical Reactions Essay',
      description: 'Write an essay on chemical bonding',
      subjectId: '3',
      teacherId: '2',
      dueDate: '2025-10-12',
      submittedAt: '2025-10-10',
      grade: 85,
      status: 'graded' as const
    }
  ];

  const attendance = [
    { id: '1', studentId: user.id, scheduleId: '1', date: '2025-10-07', status: 'present' as const },
    { id: '2', studentId: user.id, scheduleId: '2', date: '2025-10-01', status: 'present' as const },
    { id: '3', studentId: user.id, scheduleId: '3', date: '2025-09-25', status: 'absent' as const },
    { id: '4', studentId: user.id, scheduleId: '4', date: '2025-09-26', status: 'late' as const },
    { id: '5', studentId: user.id, scheduleId: '5', date: '2025-09-27', status: 'present' as const }
  ];

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getTeacherName = (id: string) => teachers.find(t => t.id === id)?.name || 'Unknown';
  const getClassroomName = (id: string) => classrooms.find(c => c.id === id)?.name || 'Unknown';

  const stats = {
    totalClasses: mySchedules.length,
    pendingAssignments: assignments.filter(a => a.status === 'pending').length,
    averageGrade: Math.round(assignments.filter(a => a.grade).reduce((sum, a) => sum + (a.grade || 0), 0) / assignments.filter(a => a.grade).length),
    attendanceRate: Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)
  };

  const todayClasses = mySchedules.filter(s => s.dayOfWeek === 'Monday'); // Mock for today

  const getAssignmentIcon = (status: string) => {
    switch (status) {
      case 'pending': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'submitted': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'graded': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getAttendanceIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'absent': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'late': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Student Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, {user.name}</p>
              </div>
            </div>
            <Button onClick={onLogout} variant="outline" className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schedule">My Schedule</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="grades">Grades</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Enrolled Classes</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalClasses}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Assignments</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingAssignments}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageGrade}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.attendanceRate}%</div>
                  <Progress value={stats.attendanceRate} className="mt-2" />
                </CardContent>
              </Card>
            </div>

            {/* Today's Classes */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Classes</CardTitle>
                <CardDescription>Your scheduled classes for today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {todayClasses.map((schedule) => (
                    <div key={schedule.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <h4 className="font-semibold">{getSubjectName(schedule.subjectId)}</h4>
                        <p className="text-sm text-gray-600">
                          {schedule.startTime} - {schedule.endTime} • {getClassroomName(schedule.classroomId)}
                        </p>
                        <p className="text-sm text-gray-500">Prof. {getTeacherName(schedule.teacherId)}</p>
                      </div>
                      <Badge variant="outline">Enrolled</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Assignments */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Assignments</CardTitle>
                <CardDescription>Assignments due soon</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assignments.filter(a => a.status === 'pending').map((assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getAssignmentIcon(assignment.status)}
                        <div>
                          <h4 className="font-medium">{assignment.title}</h4>
                          <p className="text-sm text-gray-600">
                            {getSubjectName(assignment.subjectId)} • Due: {assignment.dueDate}
                          </p>
                        </div>
                      </div>
                      <Badge variant="destructive">Due Soon</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle>My Class Schedule</CardTitle>
                <CardDescription>Your weekly class timetable</CardDescription>
              </CardHeader>
              <CardContent>
                <TimetableView 
                  schedules={mySchedules} 
                  subjects={subjects} 
                  teachers={teachers} 
                  classrooms={classrooms} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assignments">
            <Card>
              <CardHeader>
                <CardTitle>My Assignments</CardTitle>
                <CardDescription>Track your assignments and submissions</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Assignment</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map((assignment) => (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getAssignmentIcon(assignment.status)}
                            <div>
                              <div className="font-medium">{assignment.title}</div>
                              <div className="text-sm text-gray-600">{assignment.description}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getSubjectName(assignment.subjectId)}</TableCell>
                        <TableCell>{getTeacherName(assignment.teacherId)}</TableCell>
                        <TableCell>{assignment.dueDate}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              assignment.status === 'pending' ? 'destructive' :
                              assignment.status === 'submitted' ? 'default' : 'secondary'
                            }
                          >
                            {assignment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {assignment.status === 'pending' ? (
                            <Button size="sm">Submit</Button>
                          ) : assignment.status === 'graded' ? (
                            <Button size="sm" variant="outline">View Grade</Button>
                          ) : (
                            <Button size="sm" variant="outline">View Submission</Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="grades">
            <Card>
              <CardHeader>
                <CardTitle>My Grades</CardTitle>
                <CardDescription>View your academic performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {subjects.map((subject) => {
                    const subjectAssignments = assignments.filter(a => a.subjectId === subject.id && a.grade);
                    const average = subjectAssignments.length > 0 
                      ? Math.round(subjectAssignments.reduce((sum, a) => sum + (a.grade || 0), 0) / subjectAssignments.length)
                      : 0;
                    
                    return (
                      <div key={subject.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-center mb-4">
                          <div>
                            <h3 className="font-semibold">{subject.name}</h3>
                            <p className="text-sm text-gray-600">{subject.code} • {subject.credits} credits</p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold">{average}%</div>
                            <div className="text-sm text-gray-600">Average</div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {subjectAssignments.map((assignment) => (
                            <div key={assignment.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                              <span className="font-medium">{assignment.title}</span>
                              <Badge variant="secondary">{assignment.grade}%</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle>My Attendance</CardTitle>
                <CardDescription>Track your class attendance record</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                    <div>
                      <h3 className="font-semibold">Overall Attendance Rate</h3>
                      <p className="text-sm text-gray-600">Based on all your classes</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">{stats.attendanceRate}%</div>
                      <Progress value={stats.attendanceRate} className="mt-2 w-32" />
                    </div>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Classroom</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendance.map((record) => {
                      const schedule = mySchedules.find(s => s.id === record.scheduleId);
                      return (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">
                            {schedule ? getSubjectName(schedule.subjectId) : 'Unknown'}
                          </TableCell>
                          <TableCell>{record.date}</TableCell>
                          <TableCell>
                            {schedule ? `${schedule.startTime} - ${schedule.endTime}` : '-'}
                          </TableCell>
                          <TableCell>
                            {schedule ? getClassroomName(schedule.classroomId) : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getAttendanceIcon(record.status)}
                              <Badge 
                                variant={
                                  record.status === 'present' ? 'default' :
                                  record.status === 'late' ? 'secondary' : 'destructive'
                                }
                              >
                                {record.status}
                              </Badge>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}