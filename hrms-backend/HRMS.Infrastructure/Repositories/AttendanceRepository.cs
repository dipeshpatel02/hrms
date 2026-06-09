using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Domain.Enums;
using HRMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace HRMS.Infrastructure.Repositories;

public class AttendanceRepository : IAttendanceRepository
{
    private readonly AppDbContext _ctx;
    public AttendanceRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<PagedResult<AttendanceDto>> GetAllAsync(AttendanceFilterDto filter)
    {
        var query = _ctx.Attendances
            .Include(a => a.Employee).ThenInclude(e => e.Department)
            .AsQueryable();

        if (filter.EmployeeId.HasValue) query = query.Where(a => a.EmployeeId == filter.EmployeeId.Value);
        if (filter.DepartmentId.HasValue) query = query.Where(a => a.Employee.DepartmentId == filter.DepartmentId.Value);
        if (filter.FromDate.HasValue) query = query.Where(a => a.Date >= filter.FromDate.Value);
        if (filter.ToDate.HasValue) query = query.Where(a => a.Date <= filter.ToDate.Value);
        if (!string.IsNullOrWhiteSpace(filter.Status) && Enum.TryParse<AttendanceStatus>(filter.Status, out var status))
            query = query.Where(a => a.Status == status);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(a => a.Date)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(a => new AttendanceDto
            {
                Id = a.Id,
                EmployeeId = a.EmployeeId,
                EmployeeName = a.Employee.FirstName + " " + a.Employee.LastName,
                EmployeeCode = a.Employee.EmployeeCode,
                DepartmentName = a.Employee.Department.Name,
                Date = a.Date,
                CheckIn = a.CheckIn,
                CheckOut = a.CheckOut,
                Status = a.Status.ToString(),
                Notes = a.Notes,
                WorkingHours = a.CheckIn.HasValue && a.CheckOut.HasValue
                    ? (a.CheckOut.Value.ToTimeSpan() - a.CheckIn.Value.ToTimeSpan()).TotalHours
                    : null
            })
            .ToListAsync();

        return new PagedResult<AttendanceDto> { Items = items, TotalCount = total, Page = filter.Page, PageSize = filter.PageSize };
    }

    public async Task<AttendanceDto?> GetByIdAsync(int id) =>
        await _ctx.Attendances
            .Include(a => a.Employee).ThenInclude(e => e.Department)
            .Where(a => a.Id == id)
            .Select(a => new AttendanceDto
            {
                Id = a.Id,
                EmployeeId = a.EmployeeId,
                EmployeeName = a.Employee.FirstName + " " + a.Employee.LastName,
                EmployeeCode = a.Employee.EmployeeCode,
                DepartmentName = a.Employee.Department.Name,
                Date = a.Date,
                CheckIn = a.CheckIn,
                CheckOut = a.CheckOut,
                Status = a.Status.ToString(),
                Notes = a.Notes,
                WorkingHours = a.CheckIn.HasValue && a.CheckOut.HasValue
                    ? (a.CheckOut.Value.ToTimeSpan() - a.CheckIn.Value.ToTimeSpan()).TotalHours
                    : null
            })
            .FirstOrDefaultAsync();

    public async Task<Attendance> CreateAsync(Attendance attendance)
    {
        _ctx.Attendances.Add(attendance);
        await _ctx.SaveChangesAsync();
        return attendance;
    }

    public async Task<Attendance> UpdateAsync(Attendance attendance)
    {
        _ctx.Attendances.Update(attendance);
        await _ctx.SaveChangesAsync();
        return attendance;
    }

    public async Task DeleteAsync(int id)
    {
        var att = await _ctx.Attendances.FindAsync(id);
        if (att != null) { _ctx.Attendances.Remove(att); await _ctx.SaveChangesAsync(); }
    }

    public async Task BulkCreateAsync(List<Attendance> attendances)
    {
        _ctx.Attendances.AddRange(attendances);
        await _ctx.SaveChangesAsync();
    }

    public async Task<List<AttendanceSummaryDto>> GetSummaryAsync(int? departmentId, DateOnly from, DateOnly to)
    {
        var query = _ctx.Employees
            .Include(e => e.Attendances)
            .Include(e => e.Department)
            .Where(e => e.Status == EmployeeStatus.Active);

        if (departmentId.HasValue) query = query.Where(e => e.DepartmentId == departmentId.Value);

        return await query.Select(e => new AttendanceSummaryDto
        {
            EmployeeId = e.Id,
            EmployeeName = e.FirstName + " " + e.LastName,
            TotalDays = e.Attendances.Count(a => a.Date >= from && a.Date <= to),
            PresentDays = e.Attendances.Count(a => a.Date >= from && a.Date <= to && a.Status == AttendanceStatus.Present),
            AbsentDays = e.Attendances.Count(a => a.Date >= from && a.Date <= to && a.Status == AttendanceStatus.Absent),
            LateDays = e.Attendances.Count(a => a.Date >= from && a.Date <= to && a.Status == AttendanceStatus.Late),
            HalfDays = e.Attendances.Count(a => a.Date >= from && a.Date <= to && a.Status == AttendanceStatus.HalfDay),
            LeaveDays = e.Attendances.Count(a => a.Date >= from && a.Date <= to && a.Status == AttendanceStatus.OnLeave),
            AttendancePercentage = e.Attendances.Count(a => a.Date >= from && a.Date <= to) == 0 ? 0 :
                (double)e.Attendances.Count(a => a.Date >= from && a.Date <= to && a.Status == AttendanceStatus.Present) /
                e.Attendances.Count(a => a.Date >= from && a.Date <= to) * 100
        }).ToListAsync();
    }

    public async Task<List<AttendanceTrendDto>> GetTrendAsync(int days)
    {
        var from = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-days));
        return await _ctx.Attendances
            .Where(a => a.Date >= from)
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
    }

    public async Task<bool> ExistsAsync(int employeeId, DateOnly date) =>
        await _ctx.Attendances.AnyAsync(a => a.EmployeeId == employeeId && a.Date == date);
}
