using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace HRMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class AttendanceController : ControllerBase
{
    private readonly IAttendanceRepository _attendance;
    private readonly IEmployeeRepository _employees;

    public AttendanceController(IAttendanceRepository attendance, IEmployeeRepository employees)
    {
        _attendance = attendance;
        _employees = employees;
    }

    private static TimeOnly? ParseTime(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        // Accept "HH:mm" or "HH:mm:ss"
        if (TimeOnly.TryParseExact(value, ["HH:mm", "HH:mm:ss", "H:mm", "H:mm:ss"], out var t))
            return t;
        return null;
    }

    private static DateOnly ParseDate(string value) =>
        DateOnly.ParseExact(value, ["yyyy-MM-dd", "yyyy/MM/dd"]);

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] AttendanceFilterDto filter)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        if (role == "Employee")
        {
            var email = User.FindFirstValue(ClaimTypes.Email);
            var emp = await _employees.GetByEmailAsync(email!);
            if (emp == null)
                return Ok(new { items = Array.Empty<object>(), totalCount = 0, page = 1, pageSize = filter.PageSize, totalPages = 0 });
            filter.EmployeeId = emp.Id;
        }
        return Ok(await _attendance.GetAllAsync(filter));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var att = await _attendance.GetByIdAsync(id);
        return att == null ? NotFound() : Ok(att);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAttendanceDto dto)
    {
        if (!await _employees.ExistsAsync(dto.EmployeeId))
            return BadRequest(new { message = "Employee not found" });

        var date = ParseDate(dto.Date);

        if (await _attendance.ExistsAsync(dto.EmployeeId, date))
            return BadRequest(new { message = "Attendance already recorded for this date" });

        var att = new Attendance
        {
            EmployeeId = dto.EmployeeId,
            Date = date,
            CheckIn = ParseTime(dto.CheckIn),
            CheckOut = ParseTime(dto.CheckOut),
            Status = dto.Status,
            Notes = dto.Notes
        };
        var created = await _attendance.CreateAsync(att);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, await _attendance.GetByIdAsync(created.Id));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAttendanceDto dto)
    {
        var existing = await _attendance.GetByIdAsync(id);
        if (existing == null) return NotFound();

        var att = new Attendance
        {
            Id = id,
            EmployeeId = existing.EmployeeId,
            Date = existing.Date,
            CheckIn = ParseTime(dto.CheckIn),
            CheckOut = ParseTime(dto.CheckOut),
            Status = dto.Status,
            Notes = dto.Notes
        };
        await _attendance.UpdateAsync(att);
        return Ok(await _attendance.GetByIdAsync(id));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var att = await _attendance.GetByIdAsync(id);
        if (att == null) return NotFound();
        await _attendance.DeleteAsync(id);
        return NoContent();
    }

    [HttpPost("bulk")]
    public async Task<IActionResult> BulkCreate([FromBody] BulkAttendanceDto dto)
    {
        var date = ParseDate(dto.Date);
        var attendances = new List<Attendance>();
        foreach (var entry in dto.Entries)
        {
            if (!await _employees.ExistsAsync(entry.EmployeeId)) continue;
            if (await _attendance.ExistsAsync(entry.EmployeeId, date)) continue;
            attendances.Add(new Attendance
            {
                EmployeeId = entry.EmployeeId,
                Date = date,
                CheckIn = ParseTime(entry.CheckIn),
                CheckOut = ParseTime(entry.CheckOut),
                Status = entry.Status,
                Notes = entry.Notes
            });
        }
        await _attendance.BulkCreateAsync(attendances);
        return Ok(new { message = $"{attendances.Count} records saved" });
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] int? departmentId, [FromQuery] string? from, [FromQuery] string? to)
    {
        var fromDate = from != null ? DateOnly.Parse(from) : DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-30));
        var toDate = to != null ? DateOnly.Parse(to) : DateOnly.FromDateTime(DateTime.UtcNow);
        return Ok(await _attendance.GetSummaryAsync(departmentId, fromDate, toDate));
    }
}
