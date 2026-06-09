using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace HRMS.Infrastructure.Data;

public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var opts = new DbContextOptionsBuilder<AppDbContext>();
        opts.UseMySql(
            "Server=localhost;Port=3306;Database=hrms_db;User=root;Password=root;",
            new MySqlServerVersion(new Version(8, 0, 0)));
        return new AppDbContext(opts.Options);
    }
}
