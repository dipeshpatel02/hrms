using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace HRMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class EmployeesController : ControllerBase
{
    private readonly IEmployeeRepository _employees;
    private readonly IDepartmentRepository _departments;

    public EmployeesController(IEmployeeRepository employees, IDepartmentRepository departments)
    {
        _employees = employees;
        _departments = departments;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var email = User.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(email)) return Unauthorized();
        var emp = await _employees.GetByEmailAsync(email);
        if (emp == null) return NotFound(new { message = "No employee profile linked to your account." });
        return Ok(emp);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] EmployeeFilterDto filter)
        => Ok(await _employees.GetAllAsync(filter));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var emp = await _employees.GetByIdAsync(id);
        return emp == null ? NotFound() : Ok(emp);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeDto dto)
    {
        if (!await _departments.ExistsAsync(dto.DepartmentId))
            return BadRequest(new { message = "Department not found" });

        if (await _employees.EmailExistsAsync(dto.Email))
            return BadRequest(new { message = "Email already exists" });

        var code = await _employees.GenerateEmployeeCodeAsync();
        var employee = new Employee
        {
            EmployeeCode = code,
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            Gender = dto.Gender,
            DateOfBirth = dto.DateOfBirth,
            Address = dto.Address,
            Position = dto.Position,
            Salary = dto.Salary,
            HireDate = dto.HireDate,
            Status = dto.Status,
            DepartmentId = dto.DepartmentId
        };

        var created = await _employees.CreateAsync(employee);
        var result = await _employees.GetByIdAsync(created.Id);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeDto dto)
    {
        if (!await _employees.ExistsAsync(id)) return NotFound();
        if (!await _departments.ExistsAsync(dto.DepartmentId))
            return BadRequest(new { message = "Department not found" });
        if (await _employees.EmailExistsAsync(dto.Email, id))
            return BadRequest(new { message = "Email already exists" });

        var employee = new Employee
        {
            Id = id,
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            Gender = dto.Gender,
            DateOfBirth = dto.DateOfBirth,
            Address = dto.Address,
            Position = dto.Position,
            Salary = dto.Salary,
            HireDate = dto.HireDate,
            Status = dto.Status,
            DepartmentId = dto.DepartmentId
        };

        // preserve code and created date
        var existing = await _employees.GetByIdAsync(id);
        employee.EmployeeCode = existing!.EmployeeCode;
        employee.CreatedAt = existing.CreatedAt;

        await _employees.UpdateAsync(employee);
        return Ok(await _employees.GetByIdAsync(id));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!await _employees.ExistsAsync(id)) return NotFound();
        await _employees.DeleteAsync(id);
        return NoContent();
    }

    [HttpDelete("bulk")]
    public async Task<IActionResult> BulkDelete([FromBody] List<int> ids)
    {
        foreach (var id in ids)
            if (await _employees.ExistsAsync(id))
                await _employees.DeleteAsync(id);
        return NoContent();
    }
}
