export type Role = 'Admin' | 'HR' | 'Employee';

const rules: Record<string, Role[]> = {
  manageEmployees:   ['Admin', 'HR'],
  manageDepartments: ['Admin'],
  manageAttendance:  ['Admin', 'HR'],
  viewReports:       ['Admin', 'HR'],
  viewPerformance:   ['Admin', 'HR'],
  viewDepartments:   ['Admin', 'HR'],
  viewAttendance:    ['Admin', 'HR'],
  viewEmployees:     ['Admin', 'HR'],
};

export const can = (role: string | undefined, action: keyof typeof rules): boolean =>
  role ? rules[action]?.includes(role as Role) ?? false : false;

export const navAccess: Record<string, Role[]> = {
  '/':            ['Admin', 'HR'],
  '/employees':   ['Admin', 'HR'],
  '/departments': ['Admin', 'HR'],
  '/attendance':  ['Admin', 'HR'],
  '/performance': ['Admin', 'HR'],
  '/reports':     ['Admin', 'HR'],
};
