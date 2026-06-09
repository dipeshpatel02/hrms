using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class PerformanceController : ControllerBase
{
    private readonly IPerformanceRepository _performance;
    private readonly IEmployeeRepository _employees;

    public PerformanceController(IPerformanceRepository performance, IEmployeeRepository employees)
    {
        _performance = performance;
        _employees = employees;
    }

    [HttpGet("employee/{employeeId}")]
    public async Task<IActionResult> GetByEmployee(int employeeId)
        => Ok(await _performance.GetByEmployeeAsync(employeeId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePerformanceReviewDto dto)
    {
        if (!await _employees.ExistsAsync(dto.EmployeeId))
            return BadRequest(new { message = "Employee not found" });

        var review = new PerformanceReview
        {
            EmployeeId = dto.EmployeeId,
            Year = dto.Year,
            Quarter = dto.Quarter,
            Score = dto.Score,
            Goals = dto.Goals,
            Achievements = dto.Achievements,
            Feedback = dto.Feedback,
            ReviewerName = dto.ReviewerName,
            ReviewDate = DateTime.UtcNow
        };
        await _performance.CreateAsync(review);
        return Ok(await _performance.GetByEmployeeAsync(dto.EmployeeId));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var review = await _performance.GetByIdAsync(id);
        if (review == null) return NotFound();
        await _performance.DeleteAsync(id);
        return NoContent();
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard()
        => Ok(await _performance.GetDashboardStatsAsync());

    [HttpGet("hiring-trend")]
    public async Task<IActionResult> GetHiringTrend([FromQuery] int months = 12)
        => Ok(await _performance.GetHiringTrendAsync(months));
}
