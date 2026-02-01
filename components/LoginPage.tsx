import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { School, Users, GraduationCap, Shield, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

interface LoginCredentials {
  email: string;
  password: string;
  role: 'admin' | 'teacher' | 'student';
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  department?: string;
  grade?: string;
  permissions: string[];
}

interface LoginPageProps {
  onLogin: (user: User) => void;
}

// Mock user database
const mockUsers = {
  admin: {
    'admin@school.edu': {
      id: 'admin1',
      name: 'System Administrator',
      email: 'admin@school.edu',
      password: 'admin123',
      role: 'admin' as const,
      permissions: ['manage_all', 'view_all', 'edit_all', 'delete_all']
    }
  },
  teacher: {
    'john.smith@school.edu': {
      id: 'teacher1',
      name: 'Dr. John Smith',
      email: 'john.smith@school.edu',
      password: 'teacher123',
      role: 'teacher' as const,
      department: 'Mathematics',
      permissions: ['view_schedule', 'manage_classes', 'view_students', 'grade_students']
    },
    'sarah.johnson@school.edu': {
      id: 'teacher2',
      name: 'Prof. Sarah Johnson',
      email: 'sarah.johnson@school.edu',
      password: 'teacher123',
      role: 'teacher' as const,
      department: 'Science',
      permissions: ['view_schedule', 'manage_classes', 'view_students', 'grade_students']
    }
  },
  student: {
    'alice.cooper@student.edu': {
      id: 'student1',
      name: 'Alice Cooper',
      email: 'alice.cooper@student.edu',
      password: 'student123',
      role: 'student' as const,
      grade: '10th',
      permissions: ['view_schedule', 'view_grades', 'view_assignments']
    },
    'bob.davis@student.edu': {
      id: 'student2',
      name: 'Bob Davis',
      email: 'bob.davis@student.edu',
      password: 'student123',
      role: 'student' as const,
      grade: '11th',
      permissions: ['view_schedule', 'view_grades', 'view_assignments']
    }
  }
};

export function LoginPage({ onLogin }: LoginPageProps) {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: '',
    role: 'admin'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const users = mockUsers[credentials.role];
      const user = users[credentials.email as keyof typeof users] as typeof mockUsers[typeof credentials.role][string] | undefined;

      if (!user || user.password !== credentials.password) {
        setError('Invalid email or password');
        setIsLoading(false);
        return;
      }

      // Create user object without password
      const authenticatedUser: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: 'department' in user ? user.department : undefined,
        grade: 'grade' in user ? user.grade : undefined,
        permissions: user.permissions
      };

      toast.success(`Welcome back, ${user.name}!`);
      onLogin(authenticatedUser);
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (role: 'admin' | 'teacher' | 'student') => {
    const demoCredentials = {
      admin: { email: 'admin@school.edu', password: 'admin123' },
      teacher: { email: 'john.smith@school.edu', password: 'teacher123' },
      student: { email: 'alice.cooper@student.edu', password: 'student123' }
    };

    setCredentials({
      ...demoCredentials[role],
      role
    });
  };

  const roleInfo = {
    admin: {
      title: 'Administrator Login',
      description: 'Full system access and management capabilities',
      icon: Shield,
      features: ['Manage all users', 'System configuration', 'Reports & analytics', 'Data management']
    },
    teacher: {
      title: 'Teacher Login',
      description: 'Manage classes, students, and academic content',
      icon: Users,
      features: ['Manage classes', 'Grade students', 'View schedules', 'Student reports']
    },
    student: {
      title: 'Student Login',
      description: 'Access your academic information and schedules',
      icon: GraduationCap,
      features: ['View schedule', 'Check grades', 'Submit assignments', 'Course materials']
    }
  };

  const currentRoleInfo = roleInfo[credentials.role];
  const RoleIcon = currentRoleInfo.icon;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left side - Branding and Info */}
        <div className="flex flex-col justify-center space-y-6">
          <div className="text-center lg:text-left">
            <div className="flex items-center gap-3 justify-center lg:justify-start mb-6">
              <School className="w-12 h-12 text-primary" />
              <div>
                <h1 className="text-3xl">Smart Classroom</h1>
                <p className="text-muted-foreground">Scheduler System</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-2xl">Welcome Back</h2>
              <p className="text-muted-foreground">
                Efficient classroom management and scheduling for modern educational institutions.
                Choose your role to access the appropriate features.
              </p>
            </div>
          </div>

          {/* Role-specific information */}
          <Card className="lg:block hidden">
            <CardHeader>
              <div className="flex items-center gap-3">
                <RoleIcon className="w-8 h-8 text-primary" />
                <div>
                  <CardTitle>{currentRoleInfo.title}</CardTitle>
                  <CardDescription>{currentRoleInfo.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {currentRoleInfo.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right side - Login Form */}
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Sign In to Your Account</CardTitle>
            <CardDescription>
              Select your role and enter your credentials to access the system
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs value={credentials.role} onValueChange={(value: string) => 
              setCredentials(prev => ({ ...prev, role: value as 'admin' | 'teacher' | 'student' }))
            }>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="admin">Admin</TabsTrigger>
                <TabsTrigger value="teacher">Teacher</TabsTrigger>
                <TabsTrigger value="student">Student</TabsTrigger>
              </TabsList>

              <form onSubmit={handleLogin} className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={credentials.email}
                    onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={credentials.password}
                      onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>
            </Tabs>

            {/* Demo login buttons */}
            <div className="space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Demo Accounts
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin('admin')}
                  className="text-xs"
                >
                  Admin Demo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin('teacher')}
                  className="text-xs"
                >
                  Teacher Demo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin('student')}
                  className="text-xs"
                >
                  Student Demo
                </Button>
              </div>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p>Having trouble? Contact your system administrator.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}