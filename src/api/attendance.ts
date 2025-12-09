import { apiClient } from './client';

export type AttendanceRecord = {
  id: string;
  user: string;
  date: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  createdAt?: string;
  updatedAt?: string;
};

type AttendanceResponse = {
  attendance: AttendanceRecord | null;
};

export async function fetchAttendance(date?: string): Promise<AttendanceRecord | null> {
  const params = date ? { date } : undefined;
  const { data } = await apiClient.get<AttendanceResponse>('/attendance', { params });
  return data.attendance;
}

export async function submitCheckIn(timestamp?: string): Promise<AttendanceRecord | null> {
  const payload = timestamp ? { timestamp } : undefined;
  const { data } = await apiClient.post<AttendanceResponse>('/attendance/check-in', payload);
  return data.attendance;
}

export async function submitCheckOut(timestamp?: string): Promise<AttendanceRecord | null> {
  const payload = timestamp ? { timestamp } : undefined;
  const { data } = await apiClient.post<AttendanceResponse>('/attendance/check-out', payload);
  return data.attendance;
}

