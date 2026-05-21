# 📡 API Documentation

## Authentication

### POST /api/auth/login
```json
{
  "email": "admin@school.edu",
  "password": "admin123"
}
```

### POST /api/auth/register
```json
{
  "name": "John Doe",
  "email": "john@school.edu",
  "password": "securepassword123"
}
```

## Employees

### GET /api/employees
Query params: `department`, `status`, `search`

### POST /api/employees
Create new employee with full validation

### GET /api/employees/:id
Get single employee with documents and attendance

### PUT /api/employees/:id
Update employee data

### DELETE /api/employees/:id
Delete employee (with cascade)

### POST /api/employees/:id/archive
Archive employee (soft delete)

## Attendance

### GET /api/attendance
Query params: `date` (YYYY-MM-DD), `month` (YYYY-MM), `employeeId`

### POST /api/attendance
```json
{
  "employeeId": "...",
  "date": "2026-05-21",
  "status": "PRESENT",
  "checkIn": "2026-05-21T08:30:00Z",
  "checkOut": "2026-05-21T16:30:00Z"
}
```

## Reports

### GET /api/reports/:id
Report types: `employee-summary`, `attendance-monthly`, `attendance-daily`, `department-stats`, `new-hires`, `resigned`

Query params: `start`, `end` (date range)

## Settings

### GET /api/settings
Requires admin role

### POST /api/settings
Update system settings
