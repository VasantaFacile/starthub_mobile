export type Role = 'employee' | 'manager' | 'hr' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  designation: string;
  department: string;
  phone: string;
  address: string;
  emergencyContact: string;
  dateOfBirth: string; // ISO yyyy-mm-dd
  joinedOn: string;
  managerId: string | null;
  active: boolean;
  company: string;
  plan: string;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
