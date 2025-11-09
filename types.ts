export interface Employee {
  id: number;
  name: string;
  department: string;
  designation: string;
  contact: string;
  email: string;
  isAvailable: boolean;
  photo?: string;
  shift?: string;
}

export enum VisitorStatus {
    Inside = "Inside",
    Exited = "Exited",
}

export interface CategoryVisitor {
  id: string;
  name: string;
  photo: string; // base64 or URL
  dateAdded: Date;
}

export interface VisitorCategory {
    id: string;
    name: string;
    visitors: CategoryVisitor[];
}

export interface Visitor {
  id: string;
  visitorId?: number;
  fullName: string;
  mobileNumber: string;
  idNumber: string;
  companyName: string;
  personToMeetId: number;
  purpose: string;
  entryTime: Date;
  expectedExitTime: Date;
  exitTime?: Date;
  vehicleNumber?: string;
  photo?: string; // base64 string
  status: VisitorStatus;
  categoryId: string;
  departmentContact?: string;
  itemsCarried?: string;
  voucherDetails?: string;
  otherInfo?: string;
  categoryVisitorId?: string;
  visitorCardImage?: string; // base64 string
}

export interface AppSettings {
  googleSheetUrl: string;
  isSheetsEnabled: boolean;
}

export type AttendanceStatus = 'present' | 'absent' | 'leave';

export interface AttendanceEntry {
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceRecord {
  // Key is date string in 'YYYY-MM-DD' format
  [dateKey: string]: {
    // Key is employeeId
    [employeeId: number]: AttendanceEntry;
  };
}

export interface PrintHeader {
  id: string;
  text: string;
  fontSize: number;
  bold: boolean;
  center: boolean;
}

export type View = 'dashboard' | 'addVisitor' | 'history' | 'employees' | 'settings' | 'visitorTimeCard' | 'manageCategories' | 'reports';