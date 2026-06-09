using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace HRMS.Infrastructure.Repositories;

public class DepartmentRepository : IDepartmentRepository
{
    private readonly AppDbContext _ctx;
    public DepartmentRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<List<DepartmentDto>> GetAllAsync() =>
        await _ctx.Departments
            .Select(d => new DepartmentDto
            {
                Id = d.Id,
                Name = d.Name,
                Description = d.Description,
                ManagerName = d.ManagerName,
                EmployeeCount = d.Employees.Count(e => e.Status == Domain.Enums.EmployeeStatus.Active),
                CreatedAt = d.CreatedAt,
                AverageSalary = d.Employees.Any() ? d.Employees.Average(e => e.Salary) : 0
            })
            .OrderBy(d => d.Name)
            .ToListAsync();

    public async Task<DepartmentDto?> GetByIdAsync(int id) =>
        await _ctx.Departments
            .Where(d => d.Id == id)
            .Select(d => new DepartmentDto
            {
                Id = d.Id,
                Name = d.Name,
                Description = d.Description,
                ManagerName = d.ManagerName,
                EmployeeCount = d.Employees.Count(e => e.Status == Domain.Enums.EmployeeStatus.Active),
                CreatedAt = d.CreatedAt,
                AverageSalary = d.Employees.Any() ? d.Employees.Average(e => e.Salary) : 0
            })
            .FirstOrDefaultAsync();

    public async Task<Department> CreateAsync(Department department)
    {
        _ctx.Departments.Add(department);
        await _ctx.SaveChangesAsync();
        return department;
    }

    public async Task<Department> UpdateAsync(Department department)
    {
        _ctx.Departments.Update(department);
        await _ctx.SaveChangesAsync();
        return department;
    }

    public async Task DeleteAsync(int id)
    {
        var dept = await _ctx.Departments.FindAsync(id);
        if (dept != null) { _ctx.Departments.Remove(dept); await _ctx.SaveChangesAsync(); }
    }

    public async Task<bool> ExistsAsync(int id) => await _ctx.Departments.AnyAsync(d => d.Id == id);

    public async Task<bool> NameExistsAsync(string name, int? excludeId = null)
    {
        var query = _ctx.Departments.Where(d => d.Name.ToLower() == name.ToLower());
        if (excludeId.HasValue) query = query.Where(d => d.Id != excludeId.Value);
        return await query.AnyAsync();
    }

    public async Task<List<DepartmentHeadcountDto>> GetHeadcountsAsync() =>
        await _ctx.Departments
            .Select(d => new DepartmentHeadcountDto
            {
                Department = d.Name,
                Count = d.Employees.Count(e => e.Status == Domain.Enums.EmployeeStatus.Active),
                AverageSalary = d.Employees.Any() ? d.Employees.Average(e => e.Salary) : 0
            })
            .ToListAsync();
}
