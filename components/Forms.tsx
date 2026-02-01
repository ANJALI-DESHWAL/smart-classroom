import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { X, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { dataManager, User, Subject, Classroom, Schedule, Assignment } from './DataManager';

// Classroom Form
interface ClassroomFormProps {
  isOpen: boolean;
  onClose: () => void;
  classroom?: Classroom;
  onSave: () => void;
}

export function ClassroomForm({ isOpen, onClose, classroom, onSave }: ClassroomFormProps) {
  const [formData, setFormData] = useState({
    name: classroom?.name || '',
    capacity: classroom?.capacity || 0,
    equipment: classroom?.equipment || [],
    location: classroom?.location || ''
  });
  const [newEquipment, setNewEquipment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || formData.capacity <= 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    const classroomData: Classroom = {
      id: classroom?.id || dataManager.generateId(),
      name: formData.name,
      capacity: formData.capacity,
      equipment: formData.equipment,
      location: formData.location
    };

    if (classroom) {
      dataManager.updateClassroom(classroom.id, classroomData);
      toast.success('Classroom updated successfully');
    } else {
      dataManager.addClassroom(classroomData);
      toast.success('Classroom added successfully');
    }

    onSave();
    onClose();
  };

  const addEquipment = () => {
    if (newEquipment.trim() && !formData.equipment.includes(newEquipment.trim())) {
      setFormData({
        ...formData,
        equipment: [...formData.equipment, newEquipment.trim()]
      });
      setNewEquipment('');
    }
  };

  const removeEquipment = (item: string) => {
    setFormData({
      ...formData,
      equipment: formData.equipment.filter(e => e !== item)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{classroom ? 'Edit Classroom' : 'Add New Classroom'}</DialogTitle>
          <DialogDescription>
            {classroom ? 'Update classroom information' : 'Create a new classroom'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Classroom Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Room A101"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="capacity">Capacity *</Label>
            <Input
              id="capacity"
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
              placeholder="e.g., 30"
              required
            />
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Building A, Floor 1"
            />
          </div>

          <div>
            <Label>Equipment</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newEquipment}
                onChange={(e) => setNewEquipment(e.target.value)}
                placeholder="Add equipment"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addEquipment())}
              />
              <Button type="button" onClick={addEquipment} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.equipment.map((item) => (
                <Badge key={item} variant="secondary" className="flex items-center gap-1">
                  {item}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => removeEquipment(item)}
                  />
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {classroom ? 'Update' : 'Create'} Classroom
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Subject Form
interface SubjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  subject?: Subject;
  onSave: () => void;
}

export function SubjectForm({ isOpen, onClose, subject, onSave }: SubjectFormProps) {
  const [formData, setFormData] = useState({
    name: subject?.name || '',
    code: subject?.code || '',
    credits: subject?.credits || 0,
    description: subject?.description || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.code || formData.credits <= 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    const subjectData: Subject = {
      id: subject?.id || dataManager.generateId(),
      name: formData.name,
      code: formData.code.toUpperCase(),
      credits: formData.credits,
      description: formData.description
    };

    if (subject) {
      dataManager.updateSubject(subject.id, subjectData);
      toast.success('Subject updated successfully');
    } else {
      dataManager.addSubject(subjectData);
      toast.success('Subject added successfully');
    }

    onSave();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{subject ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
          <DialogDescription>
            {subject ? 'Update subject information' : 'Create a new subject'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Subject Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Mathematics"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="code">Subject Code *</Label>
            <Input
              id="code"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g., MATH101"
              required
            />
          </div>

          <div>
            <Label htmlFor="credits">Credits *</Label>
            <Input
              id="credits"
              type="number"
              min="1"
              max="10"
              value={formData.credits}
              onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) || 0 })}
              placeholder="e.g., 3"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the subject"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {subject ? 'Update' : 'Create'} Subject
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// User Form (for admin to add teachers/students)
interface UserFormProps {
  isOpen: boolean;
  onClose: () => void;
  user?: User;
  onSave: () => void;
}

export function UserForm({ isOpen, onClose, user, onSave }: UserFormProps) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'student' as 'teacher' | 'student',
    password: '',
    grade: user?.grade || '',
    subjects: user?.subjects || []
  });

  const subjects = dataManager.getSubjects();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || (!user && !formData.password)) {
      toast.error('Please fill in all required fields');
      return;
    }

    const userData: User = {
      id: user?.id || dataManager.generateId(),
      name: formData.name,
      email: formData.email,
      role: formData.role,
      ...(formData.password && { password: formData.password }),
      ...(formData.role === 'student' && { grade: formData.grade }),
      ...(formData.role === 'teacher' && { subjects: formData.subjects })
    };

    if (user) {
      dataManager.updateUser(user.id, userData);
      toast.success('User updated successfully');
    } else {
      dataManager.addUser(userData);
      toast.success('User added successfully');
    }

    onSave();
    onClose();
  };

  const toggleSubject = (subjectId: string) => {
    const newSubjects = formData.subjects.includes(subjectId)
      ? formData.subjects.filter(id => id !== subjectId)
      : [...formData.subjects, subjectId];
    setFormData({ ...formData, subjects: newSubjects });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{user ? 'Edit User' : 'Add New User'}</DialogTitle>
          <DialogDescription>
            {user ? 'Update user information' : 'Create a new user account'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., John Doe"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g., john@school.edu"
              required
            />
          </div>

          <div>
            <Label htmlFor="role">Role *</Label>
            <Select value={formData.role} onValueChange={(value: 'teacher' | 'student') => setFormData({ ...formData, role: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="teacher">Teacher</SelectItem>
                <SelectItem value="student">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="password">{user ? 'New Password (leave blank to keep current)' : 'Password *'}</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter password"
              required={!user}
            />
          </div>

          {formData.role === 'student' && (
            <div>
              <Label htmlFor="grade">Grade</Label>
              <Input
                id="grade"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                placeholder="e.g., 10th"
              />
            </div>
          )}

          {formData.role === 'teacher' && (
            <div>
              <Label>Teaching Subjects</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {subjects.map((subject) => (
                  <div key={subject.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`subject-${subject.id}`}
                      checked={formData.subjects.includes(subject.id)}
                      onChange={() => toggleSubject(subject.id)}
                      className="rounded"
                    />
                    <Label htmlFor={`subject-${subject.id}`} className="text-sm">
                      {subject.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {user ? 'Update' : 'Create'} User
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Schedule Form
interface ScheduleFormProps {
  isOpen: boolean;
  onClose: () => void;
  schedule?: Schedule;
  onSave: () => void;
}

export function ScheduleForm({ isOpen, onClose, schedule, onSave }: ScheduleFormProps) {
  const [formData, setFormData] = useState({
    subjectId: schedule?.subjectId || '',
    teacherId: schedule?.teacherId || '',
    classroomId: schedule?.classroomId || '',
    dayOfWeek: schedule?.dayOfWeek || '',
    startTime: schedule?.startTime || '',
    endTime: schedule?.endTime || '',
    students: schedule?.students || [],
    semester: schedule?.semester || 'Fall 2025'
  });

  const subjects = dataManager.getSubjects();
  const teachers = dataManager.getUsersByRole('teacher');
  const classrooms = dataManager.getClassrooms();
  const students = dataManager.getUsersByRole('student');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subjectId || !formData.teacherId || !formData.classroomId || 
        !formData.dayOfWeek || !formData.startTime || !formData.endTime) {
      toast.error('Please fill in all required fields');
      return;
    }

    const scheduleData: Schedule = {
      id: schedule?.id || dataManager.generateId(),
      subjectId: formData.subjectId,
      teacherId: formData.teacherId,
      classroomId: formData.classroomId,
      dayOfWeek: formData.dayOfWeek,
      startTime: formData.startTime,
      endTime: formData.endTime,
      students: formData.students,
      semester: formData.semester
    };

    if (schedule) {
      dataManager.updateSchedule(schedule.id, scheduleData);
      toast.success('Schedule updated successfully');
    } else {
      dataManager.addSchedule(scheduleData);
      toast.success('Schedule created successfully');
    }

    onSave();
    onClose();
  };

  const toggleStudent = (studentId: string) => {
    const newStudents = formData.students.includes(studentId)
      ? formData.students.filter(id => id !== studentId)
      : [...formData.students, studentId];
    setFormData({ ...formData, students: newStudents });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{schedule ? 'Edit Schedule' : 'Create New Schedule'}</DialogTitle>
          <DialogDescription>
            {schedule ? 'Update class schedule' : 'Create a new class schedule'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="subject">Subject *</Label>
              <Select value={formData.subjectId} onValueChange={(value) => setFormData({ ...formData, subjectId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="teacher">Teacher *</Label>
              <Select value={formData.teacherId} onValueChange={(value) => setFormData({ ...formData, teacherId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="classroom">Classroom *</Label>
              <Select value={formData.classroomId} onValueChange={(value) => setFormData({ ...formData, classroomId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select classroom" />
                </SelectTrigger>
                <SelectContent>
                  {classrooms.map((classroom) => (
                    <SelectItem key={classroom.id} value={classroom.id}>
                      {classroom.name} (Cap: {classroom.capacity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="day">Day of Week *</Label>
              <Select value={formData.dayOfWeek} onValueChange={(value) => setFormData({ ...formData, dayOfWeek: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {daysOfWeek.map((day) => (
                    <SelectItem key={day} value={day}>
                      {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startTime">Start Time *</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="endTime">End Time *</Label>
              <Input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="semester">Semester</Label>
            <Input
              id="semester"
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              placeholder="e.g., Fall 2025"
            />
          </div>

          <div>
            <Label>Enrolled Students</Label>
            <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto border rounded p-2">
              {students.map((student) => (
                <div key={student.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`student-${student.id}`}
                    checked={formData.students.includes(student.id)}
                    onChange={() => toggleStudent(student.id)}
                    className="rounded"
                  />
                  <Label htmlFor={`student-${student.id}`} className="text-sm">
                    {student.name} ({student.grade})
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Selected: {formData.students.length} students
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {schedule ? 'Update' : 'Create'} Schedule
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Assignment Form
interface AssignmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  assignment?: Assignment;
  onSave: () => void;
  teacherId: string;
}

export function AssignmentForm({ isOpen, onClose, assignment, onSave, teacherId }: AssignmentFormProps) {
  const [formData, setFormData] = useState({
    title: assignment?.title || '',
    description: assignment?.description || '',
    subjectId: assignment?.subjectId || '',
    dueDate: assignment?.dueDate || '',
    maxGrade: assignment?.maxGrade || 100
  });

  const teacher = dataManager.getUserById(teacherId);
  const subjects = dataManager.getSubjects().filter(s => teacher?.subjects?.includes(s.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.subjectId || !formData.dueDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    const assignmentData: Assignment = {
      id: assignment?.id || dataManager.generateId(),
      title: formData.title,
      description: formData.description,
      subjectId: formData.subjectId,
      teacherId: teacherId,
      dueDate: formData.dueDate,
      maxGrade: formData.maxGrade,
      createdAt: assignment?.createdAt || new Date().toISOString(),
      status: 'active'
    };

    if (assignment) {
      dataManager.updateAssignment(assignment.id, assignmentData);
      toast.success('Assignment updated successfully');
    } else {
      dataManager.addAssignment(assignmentData);
      toast.success('Assignment created successfully');
    }

    onSave();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{assignment ? 'Edit Assignment' : 'Create New Assignment'}</DialogTitle>
          <DialogDescription>
            {assignment ? 'Update assignment details' : 'Create a new assignment for your students'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Assignment Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Math Problem Set 1"
              required
            />
          </div>

          <div>
            <Label htmlFor="subject">Subject *</Label>
            <Select value={formData.subjectId} onValueChange={(value) => setFormData({ ...formData, subjectId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.name} ({subject.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the assignment"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="maxGrade">Max Grade</Label>
              <Input
                id="maxGrade"
                type="number"
                min="1"
                max="1000"
                value={formData.maxGrade}
                onChange={(e) => setFormData({ ...formData, maxGrade: parseInt(e.target.value) || 100 })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {assignment ? 'Update' : 'Create'} Assignment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}