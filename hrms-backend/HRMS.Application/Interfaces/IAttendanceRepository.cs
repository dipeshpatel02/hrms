using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces;

public interface IAttendanceRepository
{
    Task<PagedResult<AttendanceDto>> GetAllAsync(AttendanceFilterDto filter);
    Task<AttendanceDto?> GetByIdAsync(int id);
    Task<Attendance> CreateAsync(Attendance attendance);
    Task<Attendance> UpdateAsync(Attendance attendance);
    Task DeleteAsync(int id);
    Task BulkCreateAsync(List<Attendance> attendances);
    Task<List<AttendanceSummaryDto>> GetSummaryAsync(int? departmentId, DateOnly from, DateOnly to);
    Task<List<AttendanceTrendDto>> GetTrendAsync(int days);
    Task<bool> ExistsAsync(int employeeId, DateOnly date);
}
