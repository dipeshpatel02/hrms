using HRMS.Domain.Entities;
using HRMS.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HRMS.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<PerformanceReview> PerformanceReviews => Set<PerformanceReview>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Employee>(e =>
        {
            e.HasIndex(x => x.Email).IsUnique();
            e.HasIndex(x => x.EmployeeCode).IsUnique();
            e.Property(x => x.Salary).HasPrecision(18, 2);
            e.Property(x => x.Gender).HasConversion<string>();
            e.Property(x => x.Status).HasConversion<string>();
            e.HasOne(x => x.Department).WithMany(d => d.Employees)
                .HasForeignKey(x => x.DepartmentId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Attendance>(a =>
        {
            a.HasIndex(x => new { x.EmployeeId, x.Date }).IsUnique();
            a.Property(x => x.Status).HasConversion<string>();
            a.HasOne(x => x.Employee).WithMany(e => e.Attendances)
                .HasForeignKey(x => x.EmployeeId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<User>(u =>
        {
            u.HasIndex(x => x.Email).IsUnique();
            u.Property(x => x.Role).HasConversion<string>();
        });

        modelBuilder.Entity<PerformanceReview>(p =>
        {
            p.Property(x => x.Score).HasPrecision(5, 2);
            p.HasOne(x => x.Employee).WithMany(e => e.PerformanceReviews)
                .HasForeignKey(x => x.EmployeeId).OnDelete(DeleteBehavior.Cascade);
        });

        SeedData(modelBuilder);
    }

    private static void SeedData(ModelBuilder modelBuilder)
    {
        var dt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        modelBuilder.Entity<User>().HasData(
            new User { Id = 1, Username = "admin",    Email = "admin@hrms.com",    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),    Role = UserRole.Admin,    IsActive = true, CreatedAt = dt },
            new User { Id = 2, Username = "hr",       Email = "hr@hrms.com",       PasswordHash = BCrypt.Net.BCrypt.HashPassword("Hr@123"),       Role = UserRole.HR,       IsActive = true, CreatedAt = dt },
            new User { Id = 4, Username = "employee", Email = "employee@hrms.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Employee@123"), Role = UserRole.Employee, IsActive = true, CreatedAt = dt }
        );

        modelBuilder.Entity<Department>().HasData(
            new Department { Id = 1, Name = "Engineering",     Description = "Software Engineering & Development", ManagerName = "Alice Johnson", CreatedAt = dt },
            new Department { Id = 2, Name = "Human Resources", Description = "HR & Recruitment",                  ManagerName = "Bob Smith",     CreatedAt = dt },
            new Department { Id = 3, Name = "Finance",         Description = "Finance & Accounting",              ManagerName = "Carol White",   CreatedAt = dt },
            new Department { Id = 4, Name = "Marketing",       Description = "Marketing & Communications",        ManagerName = "David Brown",   CreatedAt = dt },
            new Department { Id = 5, Name = "Operations",      Description = "Operations & Logistics",            ManagerName = "Eve Davis",     CreatedAt = dt }
        );
    }
}
