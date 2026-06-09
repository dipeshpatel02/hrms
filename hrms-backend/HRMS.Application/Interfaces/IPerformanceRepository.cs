using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces;

public interface IPerformanceRepository
{
    Task<List<PerformanceReviewDto>> GetByEmployeeAsync(int employeeId);
    Task<PerformanceReviewDto?> GetByIdAsync(int id);
    Task<PerformanceReview> CreateAsync(PerformanceReview review);
    Task DeleteAsync(int id);
    Task<DashboardStatsDto> GetDashboardStatsAsync();
    Task<List<MonthlyHireDto>> GetHiringTrendAsync(int months);
}
