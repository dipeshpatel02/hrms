using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class DepartmentsController : ControllerBase
{
    private readonly IDepartmentRepository _departments;

    public DepartmentsController(IDepartmentRepository departments) => _departments = departments;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _departments.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var dept = await _departments.GetByIdAsync(id);
        return dept == null ? NotFound() : Ok(dept);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateDepartmentDto dto)
    {
        if (await _departments.NameExistsAsync(dto.Name))
            return BadRequest(new { message = "Department name already exists" });

        var dept = new Department { Name = dto.Name, Description = dto.Description, ManagerName = dto.ManagerName };
        var created = await _departments.CreateAsync(dept);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, await _departments.GetByIdAsync(created.Id));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateDepartmentDto dto)
    {
        if (!await _departments.ExistsAsync(id)) return NotFound();
        if (await _departments.NameExistsAsync(dto.Name, id))
            return BadRequest(new { message = "Department name already exists" });

        var dept = new Department { Id = id, Name = dto.Name, Description = dto.Description, ManagerName = dto.ManagerName };
        await _departments.UpdateAsync(dept);
        return Ok(await _departments.GetByIdAsync(id));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!await _departments.ExistsAsync(id)) return NotFound();
        await _departments.DeleteAsync(id);
        return NoContent();
    }
}
