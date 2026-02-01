import React from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';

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

interface TimetableViewProps {
  schedules: Schedule[];
  subjects: Subject[];
  teachers: Teacher[];
  classrooms: Classroom[];
}

export function TimetableView({ schedules, subjects, teachers, classrooms }: TimetableViewProps) {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
    '08:00-09:30',
    '09:30-11:00',
    '11:00-12:30',
    '12:30-14:00',
    '14:00-15:30',
    '15:30-17:00'
  ];

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getTeacherName = (id: string) => teachers.find(t => t.id === id)?.name || 'Unknown';
  const getClassroomName = (id: string) => classrooms.find(c => c.id === id)?.name || 'Unknown';

  const getScheduleForSlot = (day: string, timeSlot: string) => {
    const [startTime] = timeSlot.split('-');
    return schedules.find(schedule => 
      schedule.dayOfWeek === day && schedule.startTime === startTime.replace(':', ':')
    );
  };

  const getSubjectColor = (subjectId: string) => {
    const colors = [
      'bg-red-50 text-red-900 border-red-200',
      'bg-orange-50 text-orange-900 border-orange-200',
      'bg-amber-50 text-amber-900 border-amber-200',
      'bg-yellow-50 text-yellow-900 border-yellow-200',
      'bg-green-50 text-green-900 border-green-200',
      'bg-blue-50 text-blue-900 border-blue-200'
    ];
    return colors[parseInt(subjectId) % colors.length];
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-full">
        <div className="grid grid-cols-6 gap-2">
          {/* Header */}
          <div className="p-3 bg-secondary text-secondary-foreground rounded font-semibold text-center">Time</div>
          {daysOfWeek.map(day => (
            <div key={day} className="p-3 bg-secondary text-secondary-foreground rounded font-semibold text-center">
              {day}
            </div>
          ))}

          {/* Time slots */}
          {timeSlots.map(timeSlot => (
            <React.Fragment key={timeSlot}>
              <div className="p-3 bg-muted rounded text-center font-medium">
                {timeSlot}
              </div>
              {daysOfWeek.map(day => {
                const schedule = getScheduleForSlot(day, timeSlot);
                return (
                  <div key={`${day}-${timeSlot}`} className="p-2">
                    {schedule ? (
                      <Card className={`p-3 h-full border ${getSubjectColor(schedule.subjectId)}`}>
                        <CardContent className="p-0">
                          <div className="space-y-1">
                            <div className="font-semibold text-sm">
                              {getSubjectName(schedule.subjectId)}
                            </div>
                            <div className="text-xs">
                              {getTeacherName(schedule.teacherId)}
                            </div>
                            <div className="text-xs">
                              📍 {getClassroomName(schedule.classroomId)}
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              {schedule.students.length} students
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="h-full bg-accent rounded border-2 border-dashed border-border flex items-center justify-center text-muted-foreground text-sm">
                        Free
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}