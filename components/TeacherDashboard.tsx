import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Checkbox } from './ui/checkbox';
import { BookOpen, Calendar, Clock, Users, LogOut, Plus, CheckCircle, XCircle, Eye, UserPlus, Trash2 } from 'lucide-react';
import { TimetableView } from './TimetableView';
import { AssignmentForm } from './Forms';
import { dataManager, Schedule, Subject, User as UserType, Assignment, AssignmentSubmission, AttendanceRecord } from './DataManager';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
}

interface TeacherDashboardProps {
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

interface Classroom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
}

interface Student {
  id: string;
  name: string;
  email: string;
  grade: string;
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  dueDate: string;
  status: 'active' | 'completed';
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  scheduleId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
}

export function TeacherDashboard({ user, onLogout }: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Data state
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classrooms, setClassrooms] = useState<any[]>([]);
  const [mySchedules, setMySchedules] = useState<Schedule[]>([]);
  const [students, setStudents] = useState<UserType[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Form state
  const [isAssignmentFormOpen, setIsAssignmentFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewingSubmissions, setViewingSubmissions] = useState<Assignment | null>(null);
  const [gradingSubmission, setGradingSubmission] = useState<AssignmentSubmission | null>(null);
  const [gradeInput, setGradeInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  
  // Student management state
  const [managingStudents, setManagingStudents] = useState<Schedule | null>(null);
  const [selectedStudentsToAdd, setSelectedStudentsToAdd] = useState<string[]>([]);

  // Load data
  useEffect(() => {
    loadData();
  }, [user.id]);

  const loadData = () => {
    setSubjects(dataManager.getSubjects());
    setClassrooms(dataManager.getClassrooms());
    setMySchedules(dataManager.getSchedulesByTeacher(user.id));
    setStudents(dataManager.getUsersByRole('student'));
    setAssignments(dataManager.getAssignmentsByTeacher(user.id));
    setSubmissions(dataManager.getSubmissions());
    setAttendance(dataManager.getAttendance());
  };

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getClassroomName = (id: string) => classrooms.find(c => c.id === id)?.name || 'Unknown';
  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';

  const stats = {
    totalClasses: mySchedules.length,
    totalStudents: new Set(mySchedules.flatMap(s => s.students)).size,
    activeAssignments: assignments.filter(a => a.status === 'active').length,
    todayClasses: mySchedules.filter(s => s.dayOfWeek === new Date().toLocaleDateString('en-US', { weekday: 'long' })).length
  };

  // Assignment handlers
  const handleCreateAssignment = () => {
    setEditingAssignment(null);
    setIsAssignmentFormOpen(true);
  };

  const handleEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setIsAssignmentFormOpen(true);
  };

  const handleViewSubmissions = (assignment: Assignment) => {
    setViewingSubmissions(assignment);
  };

  const handleGradeSubmission = (submission: AssignmentSubmission) => {
    setGradingSubmission(submission);
    setGradeInput(submission.grade?.toString() || '');
    setFeedbackInput(submission.feedback || '');
  };

  const submitGrade = () => {
    if (!gradingSubmission) return;
    
    const grade = parseFloat(gradeInput);
    if (isNaN(grade) || grade < 0) {
      toast.error('Please enter a valid grade');
      return;
    }

    dataManager.updateSubmission(gradingSubmission.id, {
      grade: grade,
      feedback: feedbackInput,
      status: 'graded'
    });

    toast.success('Grade submitted successfully');
    setGradingSubmission(null);
    setGradeInput('');
    setFeedbackInput('');
    loadData();
  };

  // Attendance handlers
  const markAttendance = (studentId: string, scheduleId: string, status: 'present' | 'absent' | 'late') => {
    const attendanceRecord: AttendanceRecord = {
      id: dataManager.generateId(),
      studentId,
      scheduleId,
      date: selectedDate,
      status,
      markedBy: user.id
    };

    dataManager.addAttendanceRecord(attendanceRecord);
    toast.success(`Marked ${getStudentName(studentId)} as ${status}`);
    loadData();
  };

  const getAttendanceForStudent = (studentId: string, scheduleId: string) => {
    return attendance.find(a => a.studentId === studentId && a.scheduleId === scheduleId && a.date === selectedDate);
  };

  const getSubmissionsForAssignment = (assignmentId: string) => {
    return submissions.filter(s => s.assignmentId === assignmentId);
  };

  // Student management handlers
  const handleManageStudents = (schedule: Schedule) => {
    setManagingStudents(schedule);
    setSelectedStudentsToAdd([]);
  };

  const handleAddStudentsToClass = () => {
    if (!managingStudents || selectedStudentsToAdd.length === 0) return;

    const updatedStudents = [...new Set([...managingStudents.students, ...selectedStudentsToAdd])];
    dataManager.updateSchedule(managingStudents.id, { students: updatedStudents });
    
    toast.success(`Added ${selectedStudentsToAdd.length} student(s) to the class`);
    setSelectedStudentsToAdd([]);
    setManagingStudents(null);
    loadData();
  };

  const handleRemoveStudentFromClass = (scheduleId: string, studentId: string) => {
    const schedule = mySchedules.find(s => s.id === scheduleId);
    if (!schedule) return;

    const updatedStudents = schedule.students.filter(id => id !== studentId);
    dataManager.updateSchedule(scheduleId, { students: updatedStudents });
    
    toast.success('Student removed from class');
    loadData();
  };

  const getAvailableStudentsForClass = (schedule: Schedule) => {
    return students.filter(student => !schedule.students.includes(student.id));
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentsToAdd(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-secondary py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-primary mr-3" />
              <div>
                <h1 className="uppercase tracking-tight text-secondary-foreground">Teacher Dashboard</h1>
                <p className="text-secondary-foreground/80 mt-1">Welcome back, {user.name}</p>
              </div>
            </div>
            <Button onClick={onLogout} variant="outline" className="border-secondary-foreground text-secondary-foreground hover:bg-secondary-foreground hover:text-secondary">
              <LogOut className="w-4 h-4 mr-2" />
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
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalClasses}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStudents}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeAssignments}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Today's Classes</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.todayClasses}</div>
                </CardContent>
              </Card>
            </div>

            {/* Today's Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Classes</CardTitle>
                <CardDescription>Your scheduled classes for today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mySchedules.filter(s => s.dayOfWeek === 'Monday').map((schedule) => (
                    <div key={schedule.id} className="flex items-center justify-between p-4 bg-accent border border-border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{getSubjectName(schedule.subjectId)}</h4>
                        <p className="text-sm text-gray-600">
                          {schedule.startTime} - {schedule.endTime} • {getClassroomName(schedule.classroomId)}
                        </p>
                      </div>
                      <Badge>{schedule.students.length} students</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Assignments */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Assignments</CardTitle>
                <CardDescription>Recently created assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assignments.slice(0, 3).map((assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{assignment.title}</h4>
                        <p className="text-sm text-gray-600">{getSubjectName(assignment.subjectId)} • Due: {assignment.dueDate}</p>
                      </div>
                      <Badge variant={assignment.status === 'active' ? 'default' : 'secondary'}>
                        {assignment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle>My Teaching Schedule</CardTitle>
                <CardDescription>Your weekly class schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <TimetableView 
                  schedules={mySchedules} 
                  subjects={subjects} 
                  teachers={[{ id: user.id, name: user.name, email: user.email, subjects: ['1', '2'] }]} 
                  classrooms={classrooms} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>My Students</CardTitle>
                <CardDescription>Students in your classes</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Enrolled Classes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => {
                      const enrolledClasses = mySchedules.filter(s => s.students.includes(student.id));
                      return (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>{student.grade}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {enrolledClasses.map((schedule) => (
                                <Badge key={schedule.id} variant="secondary">
                                  {getSubjectName(schedule.subjectId)}
                                </Badge>
                              ))}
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

          <TabsContent value="assignments">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Assignments</CardTitle>
                  <CardDescription>Manage your class assignments</CardDescription>
                </div>
                <Button onClick={handleCreateAssignment}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Assignment
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map((assignment) => (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{assignment.title}</div>
                            <div className="text-sm text-gray-600">{assignment.description}</div>
                          </div>
                        </TableCell>
                        <TableCell>{getSubjectName(assignment.subjectId)}</TableCell>
                        <TableCell>{assignment.dueDate}</TableCell>
                        <TableCell>
                          <Badge variant={assignment.status === 'active' ? 'default' : 'secondary'}>
                            {assignment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEditAssignment(assignment)}>
                              Edit
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleViewSubmissions(assignment)}>
                              View Submissions ({getSubmissionsForAssignment(assignment.id).length})
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Management</CardTitle>
                <CardDescription>Track student attendance for your classes</CardDescription>
                <div className="pt-4">
                  <label className="block text-sm font-medium mb-2">Select Date:</label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-auto"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {mySchedules.map((schedule) => (
                    <div key={schedule.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-semibold">
                          {getSubjectName(schedule.subjectId)} - {schedule.dayOfWeek} {schedule.startTime}
                        </h3>
                        <div className="flex gap-2">
                          <Badge variant="secondary">
                            {schedule.students.length} student{schedule.students.length !== 1 ? 's' : ''}
                          </Badge>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleManageStudents(schedule)}
                          >
                            <UserPlus className="w-4 h-4 mr-2" />
                            Manage Students
                          </Button>
                        </div>
                      </div>
                      
                      {schedule.students.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No students enrolled in this class</p>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="mt-4"
                            onClick={() => handleManageStudents(schedule)}
                          >
                            <UserPlus className="w-4 h-4 mr-2" />
                            Add Students
                          </Button>
                        </div>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Student</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {schedule.students.map((studentId) => {
                              const attendanceRecord = getAttendanceForStudent(studentId, schedule.id);
                              return (
                                <TableRow key={studentId}>
                                  <TableCell>
                                    <div className="flex items-center justify-between">
                                      <span>{getStudentName(studentId)}</span>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleRemoveStudentFromClass(schedule.id, studentId)}
                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {attendanceRecord ? (
                                      <Badge 
                                        variant={
                                          attendanceRecord.status === 'present' ? 'default' :
                                          attendanceRecord.status === 'late' ? 'secondary' : 'destructive'
                                        }
                                        className="flex items-center gap-1 w-fit"
                                      >
                                        {attendanceRecord.status === 'present' ? (
                                          <CheckCircle className="w-3 h-3" />
                                        ) : attendanceRecord.status === 'late' ? (
                                          <Clock className="w-3 h-3" />
                                        ) : (
                                          <XCircle className="w-3 h-3" />
                                        )}
                                        {attendanceRecord.status}
                                      </Badge>
                                    ) : (
                                      <Badge variant="secondary">Not marked</Badge>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex gap-2">
                                      <Button 
                                        size="sm" 
                                        variant={attendanceRecord?.status === 'present' ? 'default' : 'outline'}
                                        onClick={() => markAttendance(studentId, schedule.id, 'present')}
                                      >
                                        Present
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant={attendanceRecord?.status === 'late' ? 'default' : 'outline'}
                                        onClick={() => markAttendance(studentId, schedule.id, 'late')}
                                      >
                                        Late
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant={attendanceRecord?.status === 'absent' ? 'destructive' : 'outline'}
                                        onClick={() => markAttendance(studentId, schedule.id, 'absent')}
                                      >
                                        Absent
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Student Management Dialog */}
      <Dialog open={!!managingStudents} onOpenChange={(open) => !open && setManagingStudents(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Students</DialogTitle>
            <DialogDescription>
              Add or remove students from {managingStudents && getSubjectName(managingStudents.subjectId)} class
            </DialogDescription>
          </DialogHeader>
          
          {managingStudents && (
            <div className="space-y-6">
              {/* Currently Enrolled Students */}
              <div>
                <h3 className="font-semibold mb-3">
                  Currently Enrolled ({managingStudents.students.length})
                </h3>
                {managingStudents.students.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    No students enrolled yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {managingStudents.students.map(studentId => {
                      const student = students.find(s => s.id === studentId);
                      if (!student) return null;
                      return (
                        <div key={studentId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">{student.email}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveStudentFromClass(managingStudents.id, studentId)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Available Students to Add */}
              <div>
                <h3 className="font-semibold mb-3">
                  Available Students ({getAvailableStudentsForClass(managingStudents).length})
                </h3>
                {getAvailableStudentsForClass(managingStudents).length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    All students are already enrolled
                  </p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {getAvailableStudentsForClass(managingStudents).map(student => (
                      <div 
                        key={student.id} 
                        className="flex items-center space-x-3 p-3 bg-accent rounded-lg hover:bg-accent/80 cursor-pointer"
                        onClick={() => toggleStudentSelection(student.id)}
                      >
                        <Checkbox
                          checked={selectedStudentsToAdd.includes(student.id)}
                          onCheckedChange={() => toggleStudentSelection(student.id)}
                        />
                        <div className="flex-1">
                          <p className="font-medium">{student.name}</p>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setManagingStudents(null)}>
              Close
            </Button>
            {managingStudents && selectedStudentsToAdd.length > 0 && (
              <Button onClick={handleAddStudentsToClass}>
                <UserPlus className="w-4 h-4 mr-2" />
                Add {selectedStudentsToAdd.length} Student{selectedStudentsToAdd.length !== 1 ? 's' : ''}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assignment Form Dialog */}
      <Dialog open={isAssignmentFormOpen} onOpenChange={setIsAssignmentFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}</DialogTitle>
            <DialogDescription>
              {editingAssignment ? 'Update the assignment details' : 'Create a new assignment for your students'}
            </DialogDescription>
          </DialogHeader>
          <AssignmentForm
            assignment={editingAssignment}
            subjects={subjects}
            teacherId={user.id}
            onSubmit={(assignment) => {
              if (editingAssignment) {
                dataManager.updateAssignment(editingAssignment.id, assignment);
                toast.success('Assignment updated successfully');
              } else {
                dataManager.addAssignment({ ...assignment, id: dataManager.generateId() });
                toast.success('Assignment created successfully');
              }
              setIsAssignmentFormOpen(false);
              setEditingAssignment(null);
              loadData();
            }}
            onCancel={() => {
              setIsAssignmentFormOpen(false);
              setEditingAssignment(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* View Submissions Dialog */}
      <Dialog open={!!viewingSubmissions} onOpenChange={(open) => !open && setViewingSubmissions(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submissions for {viewingSubmissions?.title}</DialogTitle>
            <DialogDescription>
              Review and grade student submissions
            </DialogDescription>
          </DialogHeader>
          
          {viewingSubmissions && (
            <div className="space-y-4">
              {getSubmissionsForAssignment(viewingSubmissions.id).length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No submissions yet
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Submitted At</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getSubmissionsForAssignment(viewingSubmissions.id).map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell>{getStudentName(submission.studentId)}</TableCell>
                        <TableCell>{new Date(submission.submittedAt).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={
                            submission.status === 'graded' ? 'default' : 'secondary'
                          }>
                            {submission.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {submission.grade !== undefined ? `${submission.grade}%` : '-'}
                        </TableCell>
                        <TableCell>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleGradeSubmission(submission)}
                          >
                            {submission.status === 'graded' ? 'Update Grade' : 'Grade'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Grade Submission Dialog */}
      <Dialog open={!!gradingSubmission} onOpenChange={(open) => !open && setGradingSubmission(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
            <DialogDescription>
              Enter grade and feedback for {gradingSubmission && getStudentName(gradingSubmission.studentId)}
            </DialogDescription>
          </DialogHeader>
          
          {gradingSubmission && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Grade (0-100)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value)}
                  placeholder="Enter grade"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Feedback</label>
                <Textarea
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Enter feedback for the student"
                  rows={4}
                />
              </div>
              
              <div className="bg-muted p-3 rounded">
                <p className="text-sm font-medium mb-1">Submission Content:</p>
                <p className="text-sm">{gradingSubmission.content}</p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setGradingSubmission(null)}>
              Cancel
            </Button>
            <Button onClick={submitGrade}>
              Submit Grade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}