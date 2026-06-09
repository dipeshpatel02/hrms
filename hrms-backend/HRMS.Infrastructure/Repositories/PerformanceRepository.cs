using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Domain.Enums;
using HRMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace HRMS.Infrastructure.Repositories;

public class PerformanceRepository : IPerformanceRepository
{
    private readonly AppDbContext _ctx;
    public PerformanceRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<List<PerformanceReviewDto>> GetByEmployeeAsync(int employeeId) =>
        await _ctx.PerformanceReviews
            .Include(p => p.Employee).ThenInclude(e => e.Department)
            .Where(p => p.EmployeeId == employeeId)
            .OrderByDescending(p => p.ReviewDate)
            .Select(p => new PerformanceReviewDto
            {
                Id = p.Id,
                EmployeeId = p.EmployeeId,
                EmployeeName = p.Employee.FirstName + " " + p.Employee.LastName,
                DepartmentName = p.Employee.Department.Name,
                Period = p.Period,
                Year = p.Year,
                Quarter = p.Quarter,
                Score = p.Score,
                Goals = p.Goals,
                Achievements = p.Achievements,
                Feedback = p.Feedback,
                ReviewerName = p.ReviewerName,
                ReviewDate = p.ReviewDate
            })
            .ToListAsync();

    public async Task<PerformanceReviewDto?> GetByIdAsync(int id) =>
        await _ctx.PerformanceReviews
            .Include(p => p.Employee).ThenInclude(e => e.Department)
            .Where(p => p.Id == id)
            .Select(p => new PerformanceReviewDto
            {
                Id = p.Id,
                EmployeeId = p.EmployeeId,
                EmployeeName = p.Employee.FirstName + " " + p.Employee.LastName,
                DepartmentName = p.Employee.Department.Name,
                Period = p.Period,
                Year = p.Year,
                Quarter = p.Quarter,
                Score = p.Score,
                Goals = p.Goals,
                Achievements = p.Achievements,
                Feedback = p.Feedback,
                ReviewerName = p.ReviewerName,
                ReviewDate = p.ReviewDate
            })
            .FirstOrDefaultAsync();

    public async Task<PerformanceReview> CreateAsync(PerformanceReview review)
    {
        review.Period = $"Q{review.Quarter} {review.Year}";
        _ctx.PerformanceReviews.Add(review);
        await _ctx.SaveChangesAsync();
        return review;
    }

    public async Task DeleteAsync(int id)
    {
        var review = await _ctx.PerformanceReviews.FindAsync(id);
        if (review != null) { _ctx.PerformanceReviews.Remove(review); await _ctx.SaveChangesAsync(); }
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var firstOfMonth = new DateOnly(today.Year, today.Month, 1);
        var totalEmp = await _ctx.Employees.CountAsync();
        var activeEmp = await _ctx.Employees.CountAsync(e => e.Status == EmployeeStatus.Active);
        var totalDept = await _ctx.Departments.CountAsync();
        var todayPresent = await _ctx.Attendances.CountAsync(a => a.Date == today && a.Status == AttendanceStatus.Present);
        var todayAbsent = await _ctx.Attendances.CountAsync(a => a.Date == today && a.Status == AttendanceStatus.Absent);
        var newHires = await _ctx.Employees.CountAsync(e => e.HireDate >= firstOfMonth.ToDateTime(TimeOnly.MinValue));
        var totalPayroll = await _ctx.Employees.Where(e => e.Status == EmployeeStatus.Active).SumAsync(e => e.Salary);
        var totalToday = await _ctx.Attendances.CountAsync(a => a.Date == today);
        var attendanceRate = totalToday == 0 ? 0.0 : (double)todayPresent / totalToday * 100;

        var deptHeadcounts = await _ctx.Departments
            .Select(d => new DepartmentHeadcountDto
            {
                Department = d.Name,
                Count = d.Employees.Count(e => e.Status == EmployeeStatus.Active),
                AverageSalary = d.Employees.Any() ? d.Employees.Average(e => e.Salary) : 0
            }).ToListAsync();

        var monthlyHires = await _ctx.Employees
            .GroupBy(e => new { e.HireDate.Year, e.HireDate.Month })
            .OrderByDescending(g => g.Key.Year).ThenByDescending(g => g.Key.Month)
            .Take(12)
            .Select(g => new MonthlyHireDto
            {
                Year = g.Key.Year,
                Month = g.Key.Month.ToString(),
                Count = g.Count()
            })
            .ToListAsync();

        var thirtyDaysAgo = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-30));
        var attTrend = await _ctx.Attendances
            .Where(a => a.Date >= thirtyDaysAgo)
            .GroupBy(a => a.Date)
            .OrderBy(g => g.Key)
            .Select(g => new AttendanceTrendDto
            {
                Date = g.Key.ToString("yyyy-MM-dd"),
                Present = g.Count(a => a.Status == AttendanceStatus.Present),
                Absent = g.Count(a => a.Status == AttendanceStatus.Absent),
                Late = g.Count(a => a.Status == AttendanceStatus.Late)
            })
            .ToListAsync();

        var salaryDist = new List<SalaryRangeDto>
        {
            new() { Range = "< $30K", Count = await _ctx.Employees.CountAsync(e => e.Salary < 30000) },
            new() { Range = "$30K-$50K", Count = await _ctx.Employees.CountAsync(e => e.Salary >= 30000 && e.Salary < 50000) },
            new() { Range = "$50K-$80K", Count = await _ctx.Employees.CountAsync(e => e.Salary >= 50000 && e.Salary < 80000) },
            new() { Range = "$80K-$120K", Count = await _ctx.Employees.CountAsync(e => e.Salary >= 80000 && e.Salary < 120000) },
            new() { Range = "> $120K", Count = await _ctx.Employees.CountAsync(e => e.Salary >= 120000) }
        };

        return new DashboardStatsDto
        {
            TotalEmployees = totalEmp,
            ActiveEmployees = activeEmp,
            TotalDepartments = totalDept,
            TodayPresent = todayPresent,
            TodayAbsent = todayAbsent,
            NewHiresThisMonth = newHires,
            TotalPayroll = totalPayroll,
            AttendanceRate = Math.Round(attendanceRate, 1),
            DepartmentHeadcounts = deptHeadcounts,
            MonthlyHires = monthlyHires,
            AttendanceTrend = attTrend,
            SalaryDistribution = salaryDist
        };
    }

    public async Task<List<MonthlyHireDto>> GetHiringTrendAsync(int months) =>
        await _ctx.Employees
            .GroupBy(e => new { e.HireDate.Year, e.HireDate.Month })
            .OrderByDescending(g => g.Key.Year).ThenByDescending(g => g.Key.Month)
            .Take(months)
            .Select(g => new MonthlyHireDto { Year = g.Key.Year, Month = g.Key.Month.ToString(), Count = g.Count() })
            .ToListAsync();
}
