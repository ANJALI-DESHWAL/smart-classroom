import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Plus, Edit, Trash2, Calendar, Users, BookOpen, Building, Zap, LogOut } from 'lucide-react';
import { dataManager, Classroom, Subject, User as UserType, Schedule } from './DataManager';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { TimetableView } from './TimetableView';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
}

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

export function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Data state
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<UserType[]>([]);
  const [students, setStudents] = useState<UserType[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  // Form states for adding new items
  const [newClassroom, setNewClassroom] = useState<Partial<Classroom>>({});
  const [newSubject, setNewSubject] = useState<Partial<Subject>>({});
  const [newTeacher, setNewTeacher] = useState<Partial<UserType>>({ role: 'teacher' });
  const [newStudent, setNewStudent] = useState<Partial<UserType>>({ role: 'student' });
  const [newSchedule, setNewSchedule] = useState<Partial<Schedule>>({});

  // Dialog states
  const [isClassroomDialogOpen, setIsClassroomDialogOpen] = useState(false);
  const [isSubjectDialogOpen, setIsSubjectDialogOpen] = useState(false);
  const [isTeacherDialogOpen, setIsTeacherDialogOpen] = useState(false);
  const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);

  // Editing states
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<UserType | null>(null);
  const [editingStudent, setEditingStudent] = useState<UserType | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setClassrooms(dataManager.getClassrooms());
    setSubjects(dataManager.getSubjects());
    setTeachers(dataManager.getUsersByRole('teacher'));
    setStudents(dataManager.getUsersByRole('student'));
    setSchedules(dataManager.getSchedules());
  };

  const stats = {
    totalClassrooms: classrooms.length,
    totalTeachers: teachers.length,
    totalStudents: students.length,
    totalSubjects: subjects.length,
    totalSchedules: schedules.length
  };

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getTeacherName = (id: string) => teachers.find(t => t.id === id)?.name || 'Unknown';
  const getClassroomName = (id: string) => classrooms.find(c => c.id === id)?.name || 'Unknown';

  // Classroom CRUD
  const handleCreateClassroom = () => {
    if (!newClassroom.name || !newClassroom.capacity) {
      toast.error('Please fill in all required fields');
      return;
    }

    const classroom: Classroom = {
      id: dataManager.generateId(),
      name: newClassroom.name,
      capacity: newClassroom.capacity,
      equipment: newClassroom.equipment || [],
      location: newClassroom.location
    };

    dataManager.addClassroom(classroom);
    loadData();
    setNewClassroom({});
    setIsClassroomDialogOpen(false);
    toast.success('Classroom created successfully');
  };

  const handleUpdateClassroom = () => {
    if (!editingClassroom) return;

    dataManager.updateClassroom(editingClassroom.id, editingClassroom);
    loadData();
    setEditingClassroom(null);
    setIsClassroomDialogOpen(false);
    toast.success('Classroom updated successfully');
  };

  const handleDeleteClassroom = (classroomId: string) => {
    dataManager.deleteClassroom(classroomId);
    loadData();
    toast.success('Classroom deleted successfully');
  };

  // Subject CRUD
  const handleCreateSubject = () => {
    if (!newSubject.name || !newSubject.code) {
      toast.error('Please fill in all required fields');
      return;
    }

    const subject: Subject = {
      id: dataManager.generateId(),
      name: newSubject.name,
      code: newSubject.code,
      credits: newSubject.credits || 3,
      description: newSubject.description
    };

    dataManager.addSubject(subject);
    loadData();
    setNewSubject({});
    setIsSubjectDialogOpen(false);
    toast.success('Subject created successfully');
  };

  const handleUpdateSubject = () => {
    if (!editingSubject) return;

    dataManager.updateSubject(editingSubject.id, editingSubject);
    loadData();
    setEditingSubject(null);
    setIsSubjectDialogOpen(false);
    toast.success('Subject updated successfully');
  };

  const handleDeleteSubject = (subjectId: string) => {
    dataManager.deleteSubject(subjectId);
    loadData();
    toast.success('Subject deleted successfully');
  };

  // Teacher CRUD
  const handleCreateTeacher = () => {
    if (!newTeacher.name || !newTeacher.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    const teacher: UserType = {
      id: dataManager.generateId(),
      name: newTeacher.name,
      email: newTeacher.email,
      role: 'teacher',
      password: 'teacher123',
      subjects: newTeacher.subjects || []
    };

    dataManager.addUser(teacher);
    loadData();
    setNewTeacher({ role: 'teacher' });
    setIsTeacherDialogOpen(false);
    toast.success('Teacher created successfully');
  };

  const handleUpdateTeacher = () => {
    if (!editingTeacher) return;

    dataManager.updateUser(editingTeacher.id, editingTeacher);
    loadData();
    setEditingTeacher(null);
    setIsTeacherDialogOpen(false);
    toast.success('Teacher updated successfully');
  };

  const handleDeleteTeacher = (teacherId: string) => {
    dataManager.deleteUser(teacherId);
    loadData();
    toast.success('Teacher deleted successfully');
  };

  // Student CRUD
  const handleCreateStudent = () => {
    if (!newStudent.name || !newStudent.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    const student: UserType = {
      id: dataManager.generateId(),
      name: newStudent.name,
      email: newStudent.email,
      role: 'student',
      password: 'student123',
      grade: newStudent.grade,
      enrolledSubjects: newStudent.enrolledSubjects || []
    };

    dataManager.addUser(student);
    loadData();
    setNewStudent({ role: 'student' });
    setIsStudentDialogOpen(false);
    toast.success('Student created successfully');
  };

  const handleUpdateStudent = () => {
    if (!editingStudent) return;

    dataManager.updateUser(editingStudent.id, editingStudent);
    loadData();
    setEditingStudent(null);
    setIsStudentDialogOpen(false);
    toast.success('Student updated successfully');
  };

  const handleDeleteStudent = (studentId: string) => {
    dataManager.deleteUser(studentId);
    loadData();
    toast.success('Student deleted successfully');
  };

  // Schedule CRUD
  const handleCreateSchedule = () => {
    if (!newSchedule.subjectId || !newSchedule.teacherId || !newSchedule.classroomId || !newSchedule.dayOfWeek || !newSchedule.startTime || !newSchedule.endTime) {
      toast.error('Please fill in all required fields');
      return;
    }

    const schedule: Schedule = {
      id: dataManager.generateId(),
      subjectId: newSchedule.subjectId,
      teacherId: newSchedule.teacherId,
      classroomId: newSchedule.classroomId,
      dayOfWeek: newSchedule.dayOfWeek,
      startTime: newSchedule.startTime,
      endTime: newSchedule.endTime,
      students: newSchedule.students || [],
      semester: newSchedule.semester
    };

    dataManager.addSchedule(schedule);
    loadData();
    setNewSchedule({});
    setIsScheduleDialogOpen(false);
    toast.success('Schedule created successfully');
  };

  const handleUpdateSchedule = () => {
    if (!editingSchedule) return;

    dataManager.updateSchedule(editingSchedule.id, editingSchedule);
    loadData();
    setEditingSchedule(null);
    setIsScheduleDialogOpen(false);
    toast.success('Schedule updated successfully');
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    dataManager.deleteSchedule(scheduleId);
    loadData();
    toast.success('Schedule deleted successfully');
  };

  const generateSchedule = () => {
    toast.success('Auto-schedule feature coming soon!');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="w-full bg-secondary py-6">
        <div className="max-w-[120rem] mx-auto px-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="uppercase tracking-tight text-secondary-foreground">
                ADMIN DASHBOARD
              </h1>
              <p className="text-secondary-foreground/80 mt-1">
                Welcome back, {user.name}
              </p>
            </div>
            <Button onClick={onLogout} variant="outline" className="border-secondary-foreground text-secondary-foreground hover:bg-secondary-foreground hover:text-secondary">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-[120rem] mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-secondary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-secondary/60 text-sm">Total Classrooms</p>
                  <p className="text-secondary">{stats.totalClassrooms}</p>
                </div>
                <Building className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-secondary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-secondary/60 text-sm">Faculty Members</p>
                  <p className="text-secondary">{stats.totalTeachers}</p>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-secondary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-secondary/60 text-sm">Total Students</p>
                  <p className="text-secondary">{stats.totalStudents}</p>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-secondary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-secondary/60 text-sm">Active Schedules</p>
                  <p className="text-secondary">{stats.totalSchedules}</p>
                </div>
                <Calendar className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8 border-secondary/20">
          <CardHeader>
            <CardTitle className="uppercase text-secondary">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button onClick={generateSchedule} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Zap className="w-4 h-4 mr-2" />
                Auto-Generate Schedule
              </Button>
              <Button onClick={() => setActiveTab('schedule')} variant="outline" className="border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground">
                <Calendar className="w-4 h-4 mr-2" />
                View Timetables
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Management Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-secondary/10">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="classrooms">Classrooms</TabsTrigger>
            <TabsTrigger value="subjects">Subjects</TabsTrigger>
            <TabsTrigger value="teachers">Teachers</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="border-secondary/20">
              <CardHeader>
                <CardTitle className="uppercase text-secondary">Today's Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <TimetableView schedules={schedules} subjects={subjects} teachers={teachers} classrooms={classrooms} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Classrooms Tab */}
          <TabsContent value="classrooms" className="space-y-6">
            <Card className="border-secondary/20">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="uppercase text-secondary">Classroom Management</CardTitle>
                  <Dialog open={isClassroomDialogOpen} onOpenChange={(open) => {
                    setIsClassroomDialogOpen(open);
                    if (!open) {
                      setEditingClassroom(null);
                      setNewClassroom({});
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Classroom
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="uppercase">{editingClassroom ? 'Edit Classroom' : 'Add New Classroom'}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="classroomName">Classroom Name</Label>
                          <Input
                            id="classroomName"
                            value={editingClassroom ? editingClassroom.name : newClassroom.name || ''}
                            onChange={(e) => editingClassroom 
                              ? setEditingClassroom({...editingClassroom, name: e.target.value})
                              : setNewClassroom({...newClassroom, name: e.target.value})}
                            placeholder="e.g., Room A101"
                          />
                        </div>
                        <div>
                          <Label htmlFor="capacity">Capacity</Label>
                          <Input
                            id="capacity"
                            type="number"
                            value={editingClassroom ? editingClassroom.capacity : newClassroom.capacity || ''}
                            onChange={(e) => editingClassroom
                              ? setEditingClassroom({...editingClassroom, capacity: parseInt(e.target.value)})
                              : setNewClassroom({...newClassroom, capacity: parseInt(e.target.value)})}
                            placeholder="30"
                          />
                        </div>
                        <div>
                          <Label htmlFor="location">Location</Label>
                          <Input
                            id="location"
                            value={editingClassroom ? editingClassroom.location || '' : newClassroom.location || ''}
                            onChange={(e) => editingClassroom
                              ? setEditingClassroom({...editingClassroom, location: e.target.value})
                              : setNewClassroom({...newClassroom, location: e.target.value})}
                            placeholder="Building A, Floor 1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="equipment">Equipment (comma separated)</Label>
                          <Textarea
                            id="equipment"
                            value={editingClassroom ? editingClassroom.equipment?.join(', ') : newClassroom.equipment?.join(', ') || ''}
                            onChange={(e) => {
                              const equipment = e.target.value.split(',').map(item => item.trim()).filter(item => item);
                              editingClassroom
                                ? setEditingClassroom({...editingClassroom, equipment})
                                : setNewClassroom({...newClassroom, equipment});
                            }}
                            placeholder="Projector, Whiteboard, Audio System"
                          />
                        </div>
                        <Button 
                          onClick={editingClassroom ? handleUpdateClassroom : handleCreateClassroom} 
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {editingClassroom ? 'Update Classroom' : 'Create Classroom'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classrooms.map((classroom) => (
                      <TableRow key={classroom.id}>
                        <TableCell>{classroom.name}</TableCell>
                        <TableCell>{classroom.capacity}</TableCell>
                        <TableCell>{classroom.location || 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {classroom.equipment.map((item, index) => (
                              <Badge key={index} variant="secondary">{item}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => {
                              setEditingClassroom(classroom);
                              setIsClassroomDialogOpen(true);
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Classroom</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {classroom.name}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteClassroom(classroom.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subjects Tab */}
          <TabsContent value="subjects" className="space-y-6">
            <Card className="border-secondary/20">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="uppercase text-secondary">Subject Management</CardTitle>
                  <Dialog open={isSubjectDialogOpen} onOpenChange={(open) => {
                    setIsSubjectDialogOpen(open);
                    if (!open) {
                      setEditingSubject(null);
                      setNewSubject({});
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Subject
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="uppercase">{editingSubject ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="subjectName">Subject Name</Label>
                          <Input
                            id="subjectName"
                            value={editingSubject ? editingSubject.name : newSubject.name || ''}
                            onChange={(e) => editingSubject
                              ? setEditingSubject({...editingSubject, name: e.target.value})
                              : setNewSubject({...newSubject, name: e.target.value})}
                            placeholder="Mathematics"
                          />
                        </div>
                        <div>
                          <Label htmlFor="subjectCode">Subject Code</Label>
                          <Input
                            id="subjectCode"
                            value={editingSubject ? editingSubject.code : newSubject.code || ''}
                            onChange={(e) => editingSubject
                              ? setEditingSubject({...editingSubject, code: e.target.value})
                              : setNewSubject({...newSubject, code: e.target.value})}
                            placeholder="MATH101"
                          />
                        </div>
                        <div>
                          <Label htmlFor="credits">Credits</Label>
                          <Input
                            id="credits"
                            type="number"
                            value={editingSubject ? editingSubject.credits : newSubject.credits || ''}
                            onChange={(e) => editingSubject
                              ? setEditingSubject({...editingSubject, credits: parseInt(e.target.value)})
                              : setNewSubject({...newSubject, credits: parseInt(e.target.value)})}
                            placeholder="3"
                          />
                        </div>
                        <div>
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            value={editingSubject ? editingSubject.description || '' : newSubject.description || ''}
                            onChange={(e) => editingSubject
                              ? setEditingSubject({...editingSubject, description: e.target.value})
                              : setNewSubject({...newSubject, description: e.target.value})}
                            placeholder="Subject description"
                          />
                        </div>
                        <Button 
                          onClick={editingSubject ? handleUpdateSubject : handleCreateSubject} 
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {editingSubject ? 'Update Subject' : 'Create Subject'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Credits</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjects.map((subject) => (
                      <TableRow key={subject.id}>
                        <TableCell>{subject.name}</TableCell>
                        <TableCell>{subject.code}</TableCell>
                        <TableCell>{subject.credits}</TableCell>
                        <TableCell className="max-w-xs truncate">{subject.description}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => {
                              setEditingSubject(subject);
                              setIsSubjectDialogOpen(true);
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Subject</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {subject.name}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteSubject(subject.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Teachers Tab */}
          <TabsContent value="teachers" className="space-y-6">
            <Card className="border-secondary/20">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="uppercase text-secondary">Teacher Management</CardTitle>
                  <Dialog open={isTeacherDialogOpen} onOpenChange={(open) => {
                    setIsTeacherDialogOpen(open);
                    if (!open) {
                      setEditingTeacher(null);
                      setNewTeacher({ role: 'teacher' });
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Teacher
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="uppercase">{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="teacherName">Full Name</Label>
                          <Input
                            id="teacherName"
                            value={editingTeacher ? editingTeacher.name : newTeacher.name || ''}
                            onChange={(e) => editingTeacher
                              ? setEditingTeacher({...editingTeacher, name: e.target.value})
                              : setNewTeacher({...newTeacher, name: e.target.value})}
                            placeholder="Prof. John Doe"
                          />
                        </div>
                        <div>
                          <Label htmlFor="teacherEmail">Email</Label>
                          <Input
                            id="teacherEmail"
                            type="email"
                            value={editingTeacher ? editingTeacher.email : newTeacher.email || ''}
                            onChange={(e) => editingTeacher
                              ? setEditingTeacher({...editingTeacher, email: e.target.value})
                              : setNewTeacher({...newTeacher, email: e.target.value})}
                            placeholder="teacher@school.edu"
                          />
                        </div>
                        <div>
                          <Label htmlFor="teacherSubjects">Subjects (Select multiple)</Label>
                          <Select
                            value=""
                            onValueChange={(value) => {
                              const currentSubjects = editingTeacher ? editingTeacher.subjects || [] : newTeacher.subjects || [];
                              if (!currentSubjects.includes(value)) {
                                const updatedSubjects = [...currentSubjects, value];
                                editingTeacher
                                  ? setEditingTeacher({...editingTeacher, subjects: updatedSubjects})
                                  : setNewTeacher({...newTeacher, subjects: updatedSubjects});
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select subjects" />
                            </SelectTrigger>
                            <SelectContent>
                              {subjects.map((subject) => (
                                <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex gap-1 flex-wrap mt-2">
                            {(editingTeacher ? editingTeacher.subjects : newTeacher.subjects)?.map((subjectId) => (
                              <Badge key={subjectId} variant="secondary" className="cursor-pointer" onClick={() => {
                                const currentSubjects = editingTeacher ? editingTeacher.subjects || [] : newTeacher.subjects || [];
                                const updatedSubjects = currentSubjects.filter(id => id !== subjectId);
                                editingTeacher
                                  ? setEditingTeacher({...editingTeacher, subjects: updatedSubjects})
                                  : setNewTeacher({...newTeacher, subjects: updatedSubjects});
                              }}>
                                {getSubjectName(subjectId)} ×
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button 
                          onClick={editingTeacher ? handleUpdateTeacher : handleCreateTeacher} 
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {editingTeacher ? 'Update Teacher' : 'Create Teacher'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Subjects</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell>{teacher.name}</TableCell>
                        <TableCell>{teacher.email}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {(teacher.subjects || []).map((subjectId) => (
                              <Badge key={subjectId} variant="secondary">
                                {getSubjectName(subjectId)}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => {
                              setEditingTeacher(teacher);
                              setIsTeacherDialogOpen(true);
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Teacher</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {teacher.name}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteTeacher(teacher.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-6">
            <Card className="border-secondary/20">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="uppercase text-secondary">Student Management</CardTitle>
                  <Dialog open={isStudentDialogOpen} onOpenChange={(open) => {
                    setIsStudentDialogOpen(open);
                    if (!open) {
                      setEditingStudent(null);
                      setNewStudent({ role: 'student' });
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Student
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="uppercase">{editingStudent ? 'Edit Student' : 'Add New Student'}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="studentName">Full Name</Label>
                          <Input
                            id="studentName"
                            value={editingStudent ? editingStudent.name : newStudent.name || ''}
                            onChange={(e) => editingStudent
                              ? setEditingStudent({...editingStudent, name: e.target.value})
                              : setNewStudent({...newStudent, name: e.target.value})}
                            placeholder="John Smith"
                          />
                        </div>
                        <div>
                          <Label htmlFor="studentEmail">Email</Label>
                          <Input
                            id="studentEmail"
                            type="email"
                            value={editingStudent ? editingStudent.email : newStudent.email || ''}
                            onChange={(e) => editingStudent
                              ? setEditingStudent({...editingStudent, email: e.target.value})
                              : setNewStudent({...newStudent, email: e.target.value})}
                            placeholder="student@school.edu"
                          />
                        </div>
                        <div>
                          <Label htmlFor="studentGrade">Grade</Label>
                          <Input
                            id="studentGrade"
                            value={editingStudent ? editingStudent.grade || '' : newStudent.grade || ''}
                            onChange={(e) => editingStudent
                              ? setEditingStudent({...editingStudent, grade: e.target.value})
                              : setNewStudent({...newStudent, grade: e.target.value})}
                            placeholder="10th"
                          />
                        </div>
                        <div>
                          <Label htmlFor="enrolledSubjects">Enrolled Subjects (Select multiple)</Label>
                          <Select
                            value=""
                            onValueChange={(value) => {
                              const currentSubjects = editingStudent ? editingStudent.enrolledSubjects || [] : newStudent.enrolledSubjects || [];
                              if (!currentSubjects.includes(value)) {
                                const updatedSubjects = [...currentSubjects, value];
                                editingStudent
                                  ? setEditingStudent({...editingStudent, enrolledSubjects: updatedSubjects})
                                  : setNewStudent({...newStudent, enrolledSubjects: updatedSubjects});
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select subjects" />
                            </SelectTrigger>
                            <SelectContent>
                              {subjects.map((subject) => (
                                <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex gap-1 flex-wrap mt-2">
                            {(editingStudent ? editingStudent.enrolledSubjects : newStudent.enrolledSubjects)?.map((subjectId) => (
                              <Badge key={subjectId} variant="secondary" className="cursor-pointer" onClick={() => {
                                const currentSubjects = editingStudent ? editingStudent.enrolledSubjects || [] : newStudent.enrolledSubjects || [];
                                const updatedSubjects = currentSubjects.filter(id => id !== subjectId);
                                editingStudent
                                  ? setEditingStudent({...editingStudent, enrolledSubjects: updatedSubjects})
                                  : setNewStudent({...newStudent, enrolledSubjects: updatedSubjects});
                              }}>
                                {getSubjectName(subjectId)} ×
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button 
                          onClick={editingStudent ? handleUpdateStudent : handleCreateStudent} 
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {editingStudent ? 'Update Student' : 'Create Student'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Enrolled Subjects</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>{student.grade}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {(student.enrolledSubjects || []).map((subjectId) => (
                              <Badge key={subjectId} variant="secondary">
                                {getSubjectName(subjectId)}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => {
                              setEditingStudent(student);
                              setIsStudentDialogOpen(true);
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Student</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {student.name}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteStudent(student.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-6">
            <Card className="border-secondary/20">
              <CardHeader>
                <CardTitle className="uppercase text-secondary">Weekly Timetable</CardTitle>
              </CardHeader>
              <CardContent>
                <TimetableView schedules={schedules} subjects={subjects} teachers={teachers} classrooms={classrooms} />
              </CardContent>
            </Card>

            <Card className="border-secondary/20">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="uppercase text-secondary">Schedule List</CardTitle>
                  <Dialog open={isScheduleDialogOpen} onOpenChange={(open) => {
                    setIsScheduleDialogOpen(open);
                    if (!open) {
                      setEditingSchedule(null);
                      setNewSchedule({});
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Schedule
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="uppercase">{editingSchedule ? 'Edit Schedule' : 'Create New Schedule'}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="subject">Subject</Label>
                          <Select
                            value={editingSchedule ? editingSchedule.subjectId : newSchedule.subjectId}
                            onValueChange={(value) => editingSchedule
                              ? setEditingSchedule({...editingSchedule, subjectId: value})
                              : setNewSchedule({...newSchedule, subjectId: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select subject" />
                            </SelectTrigger>
                            <SelectContent>
                              {subjects.map((subject) => (
                                <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="teacher">Teacher</Label>
                          <Select
                            value={editingSchedule ? editingSchedule.teacherId : newSchedule.teacherId}
                            onValueChange={(value) => editingSchedule
                              ? setEditingSchedule({...editingSchedule, teacherId: value})
                              : setNewSchedule({...newSchedule, teacherId: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select teacher" />
                            </SelectTrigger>
                            <SelectContent>
                              {teachers.map((teacher) => (
                                <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="classroom">Classroom</Label>
                          <Select
                            value={editingSchedule ? editingSchedule.classroomId : newSchedule.classroomId}
                            onValueChange={(value) => editingSchedule
                              ? setEditingSchedule({...editingSchedule, classroomId: value})
                              : setNewSchedule({...newSchedule, classroomId: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select classroom" />
                            </SelectTrigger>
                            <SelectContent>
                              {classrooms.map((classroom) => (
                                <SelectItem key={classroom.id} value={classroom.id}>{classroom.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="dayOfWeek">Day of Week</Label>
                          <Select
                            value={editingSchedule ? editingSchedule.dayOfWeek : newSchedule.dayOfWeek}
                            onValueChange={(value) => editingSchedule
                              ? setEditingSchedule({...editingSchedule, dayOfWeek: value})
                              : setNewSchedule({...newSchedule, dayOfWeek: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select day" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Monday">Monday</SelectItem>
                              <SelectItem value="Tuesday">Tuesday</SelectItem>
                              <SelectItem value="Wednesday">Wednesday</SelectItem>
                              <SelectItem value="Thursday">Thursday</SelectItem>
                              <SelectItem value="Friday">Friday</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="startTime">Start Time</Label>
                            <Input
                              id="startTime"
                              type="time"
                              value={editingSchedule ? editingSchedule.startTime : newSchedule.startTime || ''}
                              onChange={(e) => editingSchedule
                                ? setEditingSchedule({...editingSchedule, startTime: e.target.value})
                                : setNewSchedule({...newSchedule, startTime: e.target.value})}
                            />
                          </div>
                          <div>
                            <Label htmlFor="endTime">End Time</Label>
                            <Input
                              id="endTime"
                              type="time"
                              value={editingSchedule ? editingSchedule.endTime : newSchedule.endTime || ''}
                              onChange={(e) => editingSchedule
                                ? setEditingSchedule({...editingSchedule, endTime: e.target.value})
                                : setNewSchedule({...newSchedule, endTime: e.target.value})}
                            />
                          </div>
                        </div>
                        <Button 
                          onClick={editingSchedule ? handleUpdateSchedule : handleCreateSchedule} 
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Classroom</TableHead>
                      <TableHead>Day</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Students</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {schedules.map((schedule) => (
                      <TableRow key={schedule.id}>
                        <TableCell>{getSubjectName(schedule.subjectId)}</TableCell>
                        <TableCell>{getTeacherName(schedule.teacherId)}</TableCell>
                        <TableCell>{getClassroomName(schedule.classroomId)}</TableCell>
                        <TableCell>{schedule.dayOfWeek}</TableCell>
                        <TableCell>{schedule.startTime} - {schedule.endTime}</TableCell>
                        <TableCell>{schedule.students.length} students</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => {
                              setEditingSchedule(schedule);
                              setIsScheduleDialogOpen(true);
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Schedule</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this schedule? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteSchedule(schedule.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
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
