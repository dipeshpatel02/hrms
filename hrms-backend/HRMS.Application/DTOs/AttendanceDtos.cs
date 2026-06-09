using HRMS.Domain.Enums;

namespace HRMS.Application.DTOs;

public class AttendanceDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeCode { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public TimeOnly? CheckIn { get; set; }
    public TimeOnly? CheckOut { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public double? WorkingHours { get; set; }
}

public class CreateAttendanceDto
{
    public int EmployeeId { get; set; }
    public string Date { get; set; } = string.Empty;
    public string? CheckIn { get; set; }
    public string? CheckOut { get; set; }
    public AttendanceStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class UpdateAttendanceDto
{
    public string? CheckIn { get; set; }
    public string? CheckOut { get; set; }
    public AttendanceStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class BulkAttendanceDto
{
    public string Date { get; set; } = string.Empty;
    public List<EmployeeAttendanceEntry> Entries { get; set; } = new();
}

public class EmployeeAttendanceEntry
{
    public int EmployeeId { get; set; }
    public string? CheckIn { get; set; }
    public string? CheckOut { get; set; }
    public AttendanceStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class AttendanceSummaryDto
{
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public int TotalDays { get; set; }
    public int PresentDays { get; set; }
    public int AbsentDays { get; set; }
    public int LateDays { get; set; }
    public int HalfDays { get; set; }
    public int LeaveDays { get; set; }
    public double AttendancePercentage { get; set; }
}

public class AttendanceFilterDto
{
    public int? EmployeeId { get; set; }
    public int? DepartmentId { get; set; }
    public DateOnly? FromDate { get; set; }
    public DateOnly? ToDate { get; set; }
    public string? Status { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
