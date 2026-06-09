namespace HRMS.Application.DTOs;

public class PerformanceReviewDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
    public int Year { get; set; }
    public int Quarter { get; set; }
    public decimal Score { get; set; }
    public string? Goals { get; set; }
    public string? Achievements { get; set; }
    public string? Feedback { get; set; }
    public string ReviewerName { get; set; } = string.Empty;
    public DateTime ReviewDate { get; set; }
}

public class CreatePerformanceReviewDto
{
    public int EmployeeId { get; set; }
    public int Year { get; set; }
    public int Quarter { get; set; }
    public decimal Score { get; set; }
    public string? Goals { get; set; }
    public string? Achievements { get; set; }
    public string? Feedback { get; set; }
    public string ReviewerName { get; set; } = string.Empty;
}

public class DashboardStatsDto
{
    public int TotalEmployees { get; set; }
    public int ActiveEmployees { get; set; }
    public int TotalDepartments { get; set; }
    public int TodayPresent { get; set; }
    public int TodayAbsent { get; set; }
    public int NewHiresThisMonth { get; set; }
    public decimal TotalPayroll { get; set; }
    public double AttendanceRate { get; set; }
    public List<DepartmentHeadcountDto> DepartmentHeadcounts { get; set; } = new();
    public List<MonthlyHireDto> MonthlyHires { get; set; } = new();
    public List<AttendanceTrendDto> AttendanceTrend { get; set; } = new();
    public List<SalaryRangeDto> SalaryDistribution { get; set; } = new();
}

public class DepartmentHeadcountDto
{
    public string Department { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal AverageSalary { get; set; }
}

public class MonthlyHireDto
{
    public string Month { get; set; } = string.Empty;
    public int Year { get; set; }
    public int Count { get; set; }
}

public class AttendanceTrendDto
{
    public string Date { get; set; } = string.Empty;
    public int Present { get; set; }
    public int Absent { get; set; }
    public int Late { get; set; }
}

public class SalaryRangeDto
{
    public string Range { get; set; } = string.Empty;
    public int Count { get; set; }
}
