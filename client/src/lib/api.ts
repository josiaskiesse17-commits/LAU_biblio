/// <reference types="vite/client" />

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

async function request(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
}

async function json<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await request(path, init);
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(detail || `Request failed (${res.status})`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function api(path: string, init?: RequestInit): Promise<unknown> {
  return json(path, init);
}

export async function health(): Promise<{ ok: boolean; database: string }> {
  const result = (await json<{ ok: number; database: string }>('/health')) as {
    ok: number;
    database: string;
  };
  return { ok: result.ok === 1, database: result.database };
}

export interface Staff {
  id: number;
  username: string;
  full_name: string;
  role: 'admin' | 'manager' | 'librarian';
  is_active: boolean;
  created_at: string;
}

export async function authMe(): Promise<{ staff: Staff }> {
  return json('/auth/me');
}

export async function authSignIn(username: string, password: string): Promise<{ staff: Staff }> {
  return json('/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function authSignOut(): Promise<{ ok: boolean }> {
  return json('/auth/sign-out', { method: 'POST' });
}

export async function authLock(): Promise<{ ok: boolean }> {
  return json('/auth/lock', { method: 'POST' });
}

export interface SetupStatus {
  setupRequired: boolean;
}

export async function authSetupStatus(): Promise<SetupStatus> {
  return json('/setup/status');
}

export interface SetupResult {
  staff: Staff;
}

export async function authSetup(
  username: string,
  password: string,
  fullName: string,
): Promise<SetupResult> {
  return json('/setup', {
    method: 'POST',
    body: JSON.stringify({ username, password, fullName }),
  });
}

export interface ResetPasswordResult {
  ok: boolean;
  message: string;
}

export async function authResetPassword(
  username: string,
  password: string,
): Promise<ResetPasswordResult> {
  return json('/setup/reset-password', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export interface Title {
  id: number;
  title: string;
  authors: string;
  isbn: string | null;
  subject: string | null;
  publisher: string | null;
  publication_year: number | null;
  language: string | null;
  notes: string | null;
  created_at: string;
  copies: Copy[];
}

export interface Copy {
  id: number;
  title_id: number;
  accession_number: string;
  status: string;
  condition: string | null;
  shelf_location: string | null;
  created_at: string;
}

export interface CatalogueResult {
  id: number;
  title: string;
  authors: string;
  isbn: string | null;
  subject: string | null;
  publisher: string | null;
  publication_year: number | null;
  language: string | null;
  notes: string | null;
  created_at: string;
  copies: Copy[];
}

export async function titlesList(): Promise<{ titles: Title[] }> {
  return json('/titles');
}

export async function titleGet(id: number): Promise<{ title: Title }> {
  return json(`/titles/${id}`);
}

export async function titleCreate(fields: {
  title: string;
  authors: string;
  isbn?: string | null;
  subject?: string | null;
  publisher?: string | null;
  publication_year?: number | null;
  language?: string | null;
  notes?: string | null;
}): Promise<{ id: number }> {
  return json('/titles', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function titleUpdate(id: number, fields: Partial<Title>): Promise<{ ok: boolean }> {
  return json(`/titles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(fields),
  });
}

export async function copiesList(): Promise<{ copies: Copy[] }> {
  return json('/copies');
}

export async function copyCreate(fields: {
  title_id: number;
  accession_number: string;
  status?: string;
  condition?: string | null;
  shelf_location?: string | null;
}): Promise<{ id: number }> {
  return json('/copies', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function copyUpdate(id: number, fields: Partial<Copy>): Promise<{ ok: boolean }> {
  return json(`/copies/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(fields),
  });
}

export interface Acquisition {
  id: number;
  title_id: number;
  title: string | null;
  source: string;
  acquisition_date: string;
  supplier_donor: string | null;
  cost: number | null;
  recorded_by: number | null;
  recorded_by_name: string | null;
  created_at: string;
}

export async function acquisitionsList(): Promise<{ acquisitions: Acquisition[] }> {
  return json('/acquisitions');
}

export async function acquisitionCreate(fields: {
  title_id: number;
  source: string;
  acquisition_date: string;
  supplier_donor?: string | null;
  cost?: number | null;
}): Promise<{ id: number }> {
  return json('/acquisitions', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export interface Student {
  id: number;
  university_id: string;
  full_name: string;
  faculty: string | null;
  programme: string | null;
  year: number | null;
  contact_phone: string | null;
  contact_email: string | null;
  is_active: boolean;
  created_at: string;
}

export async function studentsList(): Promise<{ students: Student[] }> {
  return json('/students');
}

export async function studentCreate(fields: {
  university_id: string;
  full_name: string;
  faculty?: string | null;
  programme?: string | null;
  year?: number | null;
  contact_phone?: string | null;
  contact_email?: string | null;
  is_active?: boolean;
}): Promise<{ id: number }> {
  return json('/students', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function studentUpdate(
  id: number,
  fields: Partial<Student>,
): Promise<{ ok: boolean }> {
  return json(`/students/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(fields),
  });
}

export interface StaffListItem {
  id: number;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export async function staffList(): Promise<{ staff: StaffListItem[] }> {
  return json('/staff');
}

export async function staffCreate(fields: {
  username: string;
  password: string;
  fullName: string;
  role: 'admin' | 'manager' | 'librarian';
}): Promise<{ staff: StaffListItem }> {
  return json('/staff', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function staffUpdate(
  id: number,
  fields: { fullName?: string; role?: string; isActive?: boolean },
): Promise<{ staff: StaffListItem }> {
  return json(`/staff/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(fields),
  });
}

export async function staffSetPassword(id: number, password: string): Promise<{ ok: boolean }> {
  return json(`/staff/${id}/password`, {
    method: 'PATCH',
    body: JSON.stringify({ password }),
  });
}

export interface Setting {
  key: string;
  value: string;
  note: string | null;
  scope: string;
}

export async function settingsList(): Promise<{ settings: Setting[] }> {
  return json('/settings');
}

export async function settingUpdate(key: string, value: string): Promise<{ ok: boolean }> {
  return json(`/settings/${key}`, {
    method: 'PATCH',
    body: JSON.stringify({ value }),
  });
}

export interface AuditEvent {
  id: number;
  staff_id: number | null;
  staff_username: string | null;
  action: string;
  target: string | null;
  occurred_at: string;
  detail: string | null;
}

export async function auditList(): Promise<{ events: AuditEvent[] }> {
  return json('/audit');
}

export interface SearchResult {
  id: number;
  title: string;
  authors: string;
  isbn: string | null;
  subject: string | null;
  publisher: string | null;
  publication_year: number | null;
  language: string | null;
  notes: string | null;
  created_at: string;
  copies: Copy[];
}

export async function catalogueSearch(
  q: string,
): Promise<{ results: SearchResult[]; query: string }> {
  return json(`/catalogue/search?q=${encodeURIComponent(q)}`);
}

export interface Loan {
  id: number;
  copy_id: number;
  accession_number: string | null;
  title: string | null;
  student_id: number;
  university_id: string | null;
  student_name: string | null;
  staff_id: number | null;
  staff_name: string | null;
  checked_out_at: string;
  due_date: string;
  returned_at: string | null;
  status: 'active' | 'returned' | 'overdue' | 'renewed';
  renewal_count: number;
}

export interface LoanEvent {
  id: number;
  loan_id: number;
  event: string;
  occurred_at: string;
  staff_id: number | null;
  staff_username: string | null;
  note: string | null;
}

export async function loansList(): Promise<{ loans: Loan[] }> {
  return json('/loans');
}

export async function loansActive(): Promise<{ loans: Loan[] }> {
  return json('/loans/active');
}

export async function loansOverdue(): Promise<{ loans: Loan[] }> {
  return json('/loans/overdue');
}

export async function loanGet(id: number): Promise<{ loan: Loan; events: LoanEvent[] }> {
  return json(`/loans/${id}`);
}

export async function loanCheckout(fields: {
  copy_id: number;
  student_id: number;
  loan_period_days?: number;
}): Promise<{ id: number }> {
  return json('/loans/checkout', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function loanRenew(id: number): Promise<{ ok: boolean }> {
  return json(`/loans/${id}/renew`, {
    method: 'POST',
  });
}

export async function loanReturn(id: number): Promise<{ ok: boolean }> {
  return json(`/loans/${id}/return`, {
    method: 'POST',
  });
}

export interface ReadingSession {
  id: number;
  copy_id: number;
  accession_number: string | null;
  title: string | null;
  student_id: number | null;
  university_id: string | null;
  student_name: string | null;
  staff_id: number | null;
  staff_name: string | null;
  started_at: string;
  returned_to_shelf_at: string | null;
  status: 'active' | 'completed';
}

export async function readingSessionsList(): Promise<{ sessions: ReadingSession[] }> {
  return json('/reading-sessions');
}

export async function readingSessionsActive(): Promise<{ sessions: ReadingSession[] }> {
  return json('/reading-sessions/active');
}

export async function readingSessionStart(fields: {
  copy_id: number;
  student_id?: number | null;
  started_at?: string;
}): Promise<{ id: number }> {
  return json('/reading-sessions', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function readingSessionReturn(id: number): Promise<{ ok: boolean }> {
  return json(`/reading-sessions/${id}/return`, {
    method: 'POST',
  });
}

export interface Visit {
  id: number;
  checked_in_at: string;
  checked_out_at: string | null;
  purpose: 'borrowing' | 'on_site_reading' | 'studying' | 'other';
  student_id: number | null;
  university_id: string | null;
  student_name: string | null;
  staff_id: number | null;
  staff_name: string | null;
}

export async function visitsList(): Promise<{ visits: Visit[] }> {
  return json('/visits');
}

export async function visitsActive(): Promise<{ visits: Visit[] }> {
  return json('/visits/active');
}

export async function visitCheckIn(fields: {
  purpose: 'borrowing' | 'on_site_reading' | 'studying' | 'other';
  student_id?: number | null;
  checked_in_at?: string;
}): Promise<{ id: number }> {
  return json('/visits', {
    method: 'POST',
    body: JSON.stringify(fields),
  });
}

export async function visitCheckOut(id: number): Promise<{ ok: boolean }> {
  return json(`/visits/${id}/check-out`, {
    method: 'POST',
  });
}

export interface DashboardCounts {
  titles: number;
  availableCopies: number;
  activeLoans: number;
  overdueLoans: number;
  todaysVisits: number;
}

export interface RecentActivity {
  id: number;
  occurred_at: string;
  action: string;
  target: string | null;
  staff_username: string | null;
  detail: string | null;
}

export async function dashboardData(): Promise<{
  counts: DashboardCounts;
  recent: RecentActivity[];
}> {
  return json('/dashboard');
}

export interface InventoryRow {
  title: string;
  authors: string;
  subject: string | null;
  total_copies: number;
  available: number;
  on_loan: number;
  in_library_use: number;
  lost: number;
  withdrawn: number;
}

export interface CirculationRow {
  id: number;
  accession_number: string;
  title: string;
  student_name: string;
  university_id: string | null;
  checked_out_at: string;
  due_date: string;
  returned_at: string | null;
  status: string;
  renewal_count: number;
}

export interface VisitsRow {
  id: number;
  checked_in_at: string;
  checked_out_at: string | null;
  purpose: string;
  student_name: string | null;
  university_id: string | null;
  staff_name: string | null;
}

export interface VisitsByPurpose {
  purpose: string;
  count: number;
}

export async function reportsInventory(
  start?: string,
  end?: string,
): Promise<{ inventory: InventoryRow[] }> {
  const qs = new URLSearchParams();
  if (start) qs.set('start', start);
  if (end) qs.set('end', end);
  return json(`/reports/inventory${qs.toString() ? '?' + qs.toString() : ''}`);
}

export async function reportsCirculation(
  start?: string,
  end?: string,
): Promise<{ circulation: CirculationRow[] }> {
  const qs = new URLSearchParams();
  if (start) qs.set('start', start);
  if (end) qs.set('end', end);
  return json(`/reports/circulation${qs.toString() ? '?' + qs.toString() : ''}`);
}

export async function reportsOverdue(): Promise<{ overdue: CirculationRow[] }> {
  return json('/reports/overdue');
}

export async function reportsVisits(
  start?: string,
  end?: string,
): Promise<{ visits: VisitsRow[] }> {
  const qs = new URLSearchParams();
  if (start) qs.set('start', start);
  if (end) qs.set('end', end);
  return json(`/reports/visits${qs.toString() ? '?' + qs.toString() : ''}`);
}

export async function reportsVisitsByPurpose(): Promise<{
  visitsByPurpose: VisitsByPurpose[];
}> {
  return json('/reports/visits-by-purpose');
}

export async function backupExport(): Promise<void> {
  const res = await request('/backup/export', { method: 'GET' });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(detail || `Request failed (${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'lau_biblio_backup.db';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function backupRestore(file: File): Promise<{ ok: boolean; message: string }> {
  const res = await request('/backup/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: file as BodyInit,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return (await res.json()) as { ok: boolean; message: string };
}
