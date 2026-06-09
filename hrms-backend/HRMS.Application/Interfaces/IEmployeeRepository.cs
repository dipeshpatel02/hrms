using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces;

public interface IEmployeeRepository
{
    Task<PagedResult<EmployeeDto>> GetAllAsync(EmployeeFilterDto filter);
    Task<EmployeeDto?> GetByIdAsync(int id);
    Task<Employee> CreateAsync(Employee employee);
    Task<Employee> UpdateAsync(Employee employee);
    Task DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> EmailExistsAsync(string email, int? excludeId = null);
    Task<string> GenerateEmployeeCodeAsync();
    Task<List<EmployeeDto>> GetAllForExportAsync(EmployeeFilterDto filter);
    Task<List<Employee>> GetByDepartmentAsync(int departmentId);
    Task<EmployeeDto?> GetByEmailAsync(string email);
}
