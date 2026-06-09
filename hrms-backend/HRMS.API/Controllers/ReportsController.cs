using ClosedXML.Excel;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using iText.Kernel.Colors;
using iText.Kernel.Font;
using iText.Kernel.Pdf;
using iText.Layout;
using iText.Layout.Element;
using iText.Layout.Properties;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IEmployeeRepository _employees;
    private readonly IDepartmentRepository _departments;
    private readonly IAttendanceRepository _attendance;

    public ReportsController(
        IEmployeeRepository employees,
        IDepartmentRepository departments,
        IAttendanceRepository attendance)
    {
        _employees = employees;
        _departments = departments;
        _attendance = attendance;
    }

    // ─── Excel Exports ───────────────────────────────────────────────────────

    [HttpGet("employees/excel")]
    public async Task<IActionResult> EmployeesExcel([FromQuery] EmployeeFilterDto filter)
    {
        filter.PageSize = int.MaxValue;
        var data = await _employees.GetAllForExportAsync(filter);

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("Employees");

        string[] headers = { "Code", "Full Name", "Email", "Phone", "Department", "Position", "Salary", "Hire Date", "Status", "Gender" };
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(1, i + 1);
            cell.Value = headers[i];
            cell.Style.Font.Bold = true;
            cell.Style.Fill.BackgroundColor = XLColor.FromHtml("#1e40af");
            cell.Style.Font.FontColor = XLColor.White;
        }

        for (int i = 0; i < data.Count; i++)
        {
            var e = data[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = e.EmployeeCode;
            ws.Cell(row, 2).Value = e.FullName;
            ws.Cell(row, 3).Value = e.Email;
            ws.Cell(row, 4).Value = e.Phone ?? "";
            ws.Cell(row, 5).Value = e.DepartmentName;
            ws.Cell(row, 6).Value = e.Position;
            ws.Cell(row, 7).Value = (double)e.Salary;
            ws.Cell(row, 7).Style.NumberFormat.Format = "$#,##0.00";
            ws.Cell(row, 8).Value = e.HireDate.ToString("yyyy-MM-dd");
            ws.Cell(row, 9).Value = e.Status;
            ws.Cell(row, 10).Value = e.Gender;
            if (i % 2 == 1)
                ws.Row(row).Style.Fill.BackgroundColor = XLColor.FromHtml("#f0f4ff");
        }

        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return File(ms.ToArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "employees.xlsx");
    }

    [HttpGet("attendance/excel")]
    public async Task<IActionResult> AttendanceExcel([FromQuery] AttendanceFilterDto filter)
    {
        filter.PageSize = int.MaxValue;
        var result = await _attendance.GetAllAsync(filter);

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("Attendance");

        string[] headers = { "Date", "Employee Code", "Employee Name", "Department", "Check In", "Check Out", "Status", "Working Hours", "Notes" };
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(1, i + 1);
            cell.Value = headers[i];
            cell.Style.Font.Bold = true;
            cell.Style.Fill.BackgroundColor = XLColor.FromHtml("#1e40af");
            cell.Style.Font.FontColor = XLColor.White;
        }

        for (int i = 0; i < result.Items.Count; i++)
        {
            var a = result.Items[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = a.Date.ToString("yyyy-MM-dd");
            ws.Cell(row, 2).Value = a.EmployeeCode;
            ws.Cell(row, 3).Value = a.EmployeeName;
            ws.Cell(row, 4).Value = a.DepartmentName;
            ws.Cell(row, 5).Value = a.CheckIn?.ToString("HH:mm") ?? "";
            ws.Cell(row, 6).Value = a.CheckOut?.ToString("HH:mm") ?? "";
            ws.Cell(row, 7).Value = a.Status;
            ws.Cell(row, 8).Value = a.WorkingHours.HasValue ? Math.Round(a.WorkingHours.Value, 2).ToString() : "";
            ws.Cell(row, 9).Value = a.Notes ?? "";
        }

        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return File(ms.ToArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "attendance.xlsx");
    }

    [HttpGet("departments/excel")]
    public async Task<IActionResult> DepartmentsExcel()
    {
        var data = await _departments.GetAllAsync();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("Departments");

        string[] headers = { "Department", "Manager", "Employee Count", "Average Salary", "Description" };
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(1, i + 1);
            cell.Value = headers[i];
            cell.Style.Font.Bold = true;
            cell.Style.Fill.BackgroundColor = XLColor.FromHtml("#1e40af");
            cell.Style.Font.FontColor = XLColor.White;
        }

        for (int i = 0; i < data.Count; i++)
        {
            var d = data[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = d.Name;
            ws.Cell(row, 2).Value = d.ManagerName ?? "";
            ws.Cell(row, 3).Value = d.EmployeeCount;
            ws.Cell(row, 4).Value = (double)d.AverageSalary;
            ws.Cell(row, 4).Style.NumberFormat.Format = "$#,##0.00";
            ws.Cell(row, 5).Value = d.Description ?? "";
        }

        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return File(ms.ToArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "departments.xlsx");
    }

    // ─── PDF Exports ─────────────────────────────────────────────────────────

    [HttpGet("employees/pdf")]
    public async Task<IActionResult> EmployeesPdf([FromQuery] EmployeeFilterDto filter)
    {
        filter.PageSize = int.MaxValue;
        var data = await _employees.GetAllForExportAsync(filter);

        using var ms = new MemoryStream();
        var writer = new PdfWriter(ms);
        var pdf = new PdfDocument(writer);
        var doc = new Document(pdf, iText.Kernel.Geom.PageSize.A4.Rotate());

        doc.Add(new Paragraph("Employee Directory Report")
            .SetFontSize(18).SetBold()
            .SetTextAlignment(TextAlignment.CENTER)
            .SetMarginBottom(5));

        doc.Add(new Paragraph($"Generated: {DateTime.Now:dd MMM yyyy HH:mm}  |  Total: {data.Count} employees")
            .SetFontSize(9).SetTextAlignment(TextAlignment.CENTER).SetMarginBottom(15));

        var table = new Table(new float[] { 1.2f, 2f, 2.5f, 2f, 1.8f, 1.5f, 1.5f })
            .UseAllAvailableWidth();

        string[] headers = { "Code", "Name", "Email", "Department", "Position", "Salary", "Status" };
        foreach (var h in headers)
        {
            table.AddHeaderCell(new Cell().Add(new Paragraph(h).SetBold().SetFontSize(9))
                .SetBackgroundColor(new DeviceRgb(30, 64, 175))
                .SetFontColor(ColorConstants.WHITE)
                .SetPadding(6));
        }

        bool alt = false;
        foreach (var e in data)
        {
            var bg = alt ? new DeviceRgb(240, 244, 255) : ColorConstants.WHITE;
            table.AddCell(new Cell().Add(new Paragraph(e.EmployeeCode).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            table.AddCell(new Cell().Add(new Paragraph(e.FullName).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            table.AddCell(new Cell().Add(new Paragraph(e.Email).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            table.AddCell(new Cell().Add(new Paragraph(e.DepartmentName).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            table.AddCell(new Cell().Add(new Paragraph(e.Position).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            table.AddCell(new Cell().Add(new Paragraph($"${e.Salary:N0}").SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            table.AddCell(new Cell().Add(new Paragraph(e.Status).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(5));
            alt = !alt;
        }

        doc.Add(table);
        doc.Close();
        return File(ms.ToArray(), "application/pdf", "employees.pdf");
    }

    [HttpGet("attendance/pdf")]
    public async Task<IActionResult> AttendancePdf([FromQuery] AttendanceFilterDto filter)
    {
        filter.PageSize = int.MaxValue;
        var result = await _attendance.GetAllAsync(filter);

        using var ms = new MemoryStream();
        var writer = new PdfWriter(ms);
        var pdf = new PdfDocument(writer);
        var doc = new Document(pdf, iText.Kernel.Geom.PageSize.A4.Rotate());

        doc.Add(new Paragraph("Attendance Report")
            .SetFontSize(18).SetBold().SetTextAlignment(TextAlignment.CENTER).SetMarginBottom(5));
        doc.Add(new Paragraph($"Generated: {DateTime.Now:dd MMM yyyy HH:mm}  |  Total Records: {result.TotalCount}")
            .SetFontSize(9).SetTextAlignment(TextAlignment.CENTER).SetMarginBottom(15));

        var table = new Table(new float[] { 1.5f, 1.5f, 2f, 1.8f, 1.2f, 1.2f, 1.3f, 1.2f })
            .UseAllAvailableWidth();

        string[] headers = { "Date", "Emp Code", "Name", "Department", "Check In", "Check Out", "Status", "Hours" };
        foreach (var h in headers)
            table.AddHeaderCell(new Cell().Add(new Paragraph(h).SetBold().SetFontSize(9))
                .SetBackgroundColor(new DeviceRgb(30, 64, 175)).SetFontColor(ColorConstants.WHITE).SetPadding(5));

        bool alt = false;
        foreach (var a in result.Items)
        {
            var bg = alt ? new DeviceRgb(240, 244, 255) : ColorConstants.WHITE;
            table.AddCell(new Cell().Add(new Paragraph(a.Date.ToString("yyyy-MM-dd")).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.EmployeeCode).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.EmployeeName).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.DepartmentName).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.CheckIn?.ToString("HH:mm") ?? "-").SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.CheckOut?.ToString("HH:mm") ?? "-").SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.Status).SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            table.AddCell(new Cell().Add(new Paragraph(a.WorkingHours.HasValue ? $"{a.WorkingHours.Value:F1}h" : "-").SetFontSize(8)).SetBackgroundColor(bg).SetPadding(4));
            alt = !alt;
        }

        doc.Add(table);
        doc.Close();
        return File(ms.ToArray(), "application/pdf", "attendance.pdf");
    }
}
