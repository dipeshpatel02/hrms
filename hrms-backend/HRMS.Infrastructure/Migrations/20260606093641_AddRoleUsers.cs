using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HRMS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddRoleUsers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$42kUwkPpb7tPrEUphkRnreI.QpJbi3cGE3ARq9Zp7MG6hXWBqtosK");

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "CreatedAt", "Email", "IsActive", "LastLogin", "PasswordHash", "Role", "Username" },
                values: new object[,]
                {
                    { 2, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "hr@hrms.com", true, null, "$2a$11$tZHxHFa9JaKJ2iUGd3j3f.pFH/iqxgevVO74yZRpIszqJHOcgvs.2", "HR", "hr" },
                    { 3, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "manager@hrms.com", true, null, "$2a$11$ZV680K.jtJ16gkkWHt3ppOBlY0XAvEiiIsYc08/Pf6orhSitOjlVO", "Manager", "manager" },
                    { 4, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "employee@hrms.com", true, null, "$2a$11$aMfBEEmFeKiIKxPgos3V/OBoSwYiKDA5nxuYHkbi26twi17EI32By", "Employee", "employee" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$GWCfZxY5qtpDLMFp01IDZuVEnj.S4sri6KzFx..7CH2bnML8kQDJ6");
        }
    }
}
