using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Domain.Enums;
using HRMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace HRMS.Infrastructure.Repositories;

public class EmployeeRepository : IEmployeeRepository
{
    private readonly AppDbContext _ctx;
    public EmployeeRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<PagedResult<EmployeeDto>> GetAllAsync(EmployeeFilterDto filter)
    {
        var query = _ctx.Employees.Include(e => e.Department).AsQueryable();

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var s = filter.Search.ToLower();
            query = query.Where(e =>
                e.FirstName.ToLower().Contains(s) ||
                e.LastName.ToLower().Contains(s) ||
                e.Email.ToLower().Contains(s) ||
                e.EmployeeCode.ToLower().Contains(s) ||
                e.Position.ToLower().Contains(s));
        }

        if (filter.DepartmentId.HasValue)
            query = query.Where(e => e.DepartmentId == filter.DepartmentId.Value);

        if (!string.IsNullOrWhiteSpace(filter.Status) && Enum.TryParse<EmployeeStatus>(filter.Status, out var status))
            query = query.Where(e => e.Status == status);

        if (!string.IsNullOrWhiteSpace(filter.Position))
            query = query.Where(e => e.Position.ToLower().Contains(filter.Position.ToLower()));

        query = filter.SortBy?.ToLower() switch
        {
            "firstname" => filter.SortDir == "asc" ? query.OrderBy(e => e.FirstName) : query.OrderByDescending(e => e.FirstName),
            "salary" => filter.SortDir == "asc" ? query.OrderBy(e => e.Salary) : query.OrderByDescending(e => e.Salary),
            "department" => filter.SortDir == "asc" ? query.OrderBy(e => e.Department.Name) : query.OrderByDescending(e => e.Department.Name),
            _ => filter.SortDir == "asc" ? query.OrderBy(e => e.HireDate) : query.OrderByDescending(e => e.HireDate)
        };

        var total = await query.CountAsync();
        var now = DateOnly.FromDateTime(DateTime.UtcNow);
        var firstOfMonth = new DateOnly(now.Year, now.Month, 1);

        var items = await query
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(e => new EmployeeDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FirstName = e.FirstName,
                LastName = e.LastName,
                Email = e.Email,
                Phone = e.Phone,
                Gender = e.Gender.ToString(),
                DateOfBirth = e.DateOfBirth,
                Address = e.Address,
                Position = e.Position,
                Salary = e.Salary,
                HireDate = e.HireDate,
                Status = e.Status.ToString(),
                ProfileImageUrl = e.ProfileImageUrl,
                DepartmentId = e.DepartmentId,
                DepartmentName = e.Department.Name,
                CreatedAt = e.CreatedAt,
                AttendanceThisMonth = e.Attendances.Count(a => a.Date >= firstOfMonth && a.Status == AttendanceStatus.Present),
                LatestPerformanceScore = e.PerformanceReviews
                    .OrderByDescending(p => p.ReviewDate)
                    .Select(p => (decimal?)p.Score)
                    .FirstOrDefault()
            })
            .ToListAsync();

        return new PagedResult<EmployeeDto> { Items = items, TotalCount = total, Page = filter.Page, PageSize = filter.PageSize };
    }

    public async Task<EmployeeDto?> GetByIdAsync(int id)
    {
        var now = DateOnly.FromDateTime(DateTime.UtcNow);
        var firstOfMonth = new DateOnly(now.Year, now.Month, 1);

        return await _ctx.Employees
            .Include(e => e.Department)
            .Include(e => e.Attendances)
            .Include(e => e.PerformanceReviews)
            .Where(e => e.Id == id)
            .Select(e => new EmployeeDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FirstName = e.FirstName,
                LastName = e.LastName,
                Email = e.Email,
                Phone = e.Phone,
                Gender = e.Gender.ToString(),
                DateOfBirth = e.DateOfBirth,
                Address = e.Address,
                Position = e.Position,
                Salary = e.Salary,
                HireDate = e.HireDate,
                Status = e.Status.ToString(),
                ProfileImageUrl = e.ProfileImageUrl,
                DepartmentId = e.DepartmentId,
                DepartmentName = e.Department.Name,
                CreatedAt = e.CreatedAt,
                AttendanceThisMonth = e.Attendances.Count(a => a.Date >= firstOfMonth && a.Status == AttendanceStatus.Present),
                LatestPerformanceScore = e.PerformanceReviews
                    .OrderByDescending(p => p.ReviewDate)
                    .Select(p => (decimal?)p.Score)
                    .FirstOrDefault()
            })
            .FirstOrDefaultAsync();
    }

    public async Task<Employee> CreateAsync(Employee employee)
    {
        _ctx.Employees.Add(employee);
        await _ctx.SaveChangesAsync();
        return employee;
    }

    public async Task<Employee> UpdateAsync(Employee employee)
    {
        employee.UpdatedAt = DateTime.UtcNow;
        _ctx.Employees.Update(employee);
        await _ctx.SaveChangesAsync();
        return employee;
    }

    public async Task DeleteAsync(int id)
    {
        var emp = await _ctx.Employees.FindAsync(id);
        if (emp != null) { _ctx.Employees.Remove(emp); await _ctx.SaveChangesAsync(); }
    }

    public async Task<bool> ExistsAsync(int id) => await _ctx.Employees.AnyAsync(e => e.Id == id);

    public async Task<bool> EmailExistsAsync(string email, int? excludeId = null)
    {
        var query = _ctx.Employees.Where(e => e.Email == email);
        if (excludeId.HasValue) query = query.Where(e => e.Id != excludeId.Value);
        return await query.AnyAsync();
    }

    public async Task<string> GenerateEmployeeCodeAsync()
    {
        var count = await _ctx.Employees.CountAsync();
        return $"EMP-{(count + 1):D4}";
    }

    public async Task<List<EmployeeDto>> GetAllForExportAsync(EmployeeFilterDto filter)
    {
        filter.Page = 1;
        filter.PageSize = int.MaxValue;
        var result = await GetAllAsync(filter);
        return result.Items;
    }

    public async Task<List<Employee>> GetByDepartmentAsync(int departmentId) =>
        await _ctx.Employees.Where(e => e.DepartmentId == departmentId).ToListAsync();

    public async Task<EmployeeDto?> GetByEmailAsync(string email)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var firstOfMonth = new DateOnly(today.Year, today.Month, 1);
        return await _ctx.Employees
            .Include(e => e.Department)
            .Include(e => e.Attendances)
            .Include(e => e.PerformanceReviews)
            .Where(e => e.Email == email)
            .Select(e => new EmployeeDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FirstName = e.FirstName,
                LastName = e.LastName,
                Email = e.Email,
                Phone = e.Phone,
                Gender = e.Gender.ToString(),
                DateOfBirth = e.DateOfBirth,
                Address = e.Address,
                Position = e.Position,
                Salary = e.Salary,
                HireDate = e.HireDate,
                Status = e.Status.ToString(),
                DepartmentId = e.DepartmentId,
                DepartmentName = e.Department.Name,
                CreatedAt = e.CreatedAt,
                AttendanceThisMonth = e.Attendances.Count(a => a.Date >= firstOfMonth && a.Status == AttendanceStatus.Present),
                LatestPerformanceScore = e.PerformanceReviews
                    .OrderByDescending(p => p.ReviewDate)
                    .Select(p => (decimal?)p.Score)
                    .FirstOrDefault()
            })
            .FirstOrDefaultAsync();
    }
}
