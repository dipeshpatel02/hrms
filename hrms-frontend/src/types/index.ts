export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  lastLogin?: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  email: string;
  role: string;
  expiresAt: string;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
  managerName?: string;
  employeeCount: number;
  createdAt: string;
  averageSalary: number;
}

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  gender: string;
  dateOfBirth: string;
  address?: string;
  position: string;
  salary: number;
  hireDate: string;
  status: string;
  profileImageUrl?: string;
  departmentId: number;
  departmentName: string;
  createdAt: string;
  attendanceThisMonth: number;
  latestPerformanceScore?: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface EmployeeFilter {
  search?: string;
  departmentId?: number;
  status?: string;
  position?: string;
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: string;
}

export interface Attendance {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  departmentName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: string;
  notes?: string;
  workingHours?: number;
}

export interface AttendanceSummary {
  employeeId: number;
  employeeName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  halfDays: number;
  leaveDays: number;
  attendancePercentage: number;
}

export interface PerformanceReview {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  period: string;
  year: number;
  quarter: number;
  score: number;
  goals?: string;
  achievements?: string;
  feedback?: string;
  reviewerName: string;
  reviewDate: string;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  totalDepartments: number;
  todayPresent: number;
  todayAbsent: number;
  newHiresThisMonth: number;
  totalPayroll: number;
  attendanceRate: number;
  departmentHeadcounts: { department: string; count: number; averageSalary: number }[];
  monthlyHires: { month: string; year: number; count: number }[];
  attendanceTrend: { date: string; present: number; absent: number; late: number }[];
  salaryDistribution: { range: string; count: number }[];
}
