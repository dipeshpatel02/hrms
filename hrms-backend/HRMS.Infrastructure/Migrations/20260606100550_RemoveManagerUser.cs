using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HRMS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveManagerUser : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$0sYxYUzRz8BafqbTj03hd..SSb1TlSseOJkE3Zeaep6zT4cUmZcXK");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$1.PMTqPCvZHshH3iDWUZoue5EkTahoVLrOscbVbwTTrIilfJiUbtO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$iaSTq8cW4Ld.Sb6unkelM.vJiYlaEHQFQBHZ5MWLyYaIgFKFyH8WC");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$7vgfIjqJk.ko6xSgWS37KOpW0T3uq2EMAvxKVpdTi1Xl9jBqwsC2u");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$42kUwkPpb7tPrEUphkRnreI.QpJbi3cGE3ARq9Zp7MG6hXWBqtosK");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$tZHxHFa9JaKJ2iUGd3j3f.pFH/iqxgevVO74yZRpIszqJHOcgvs.2");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$ZV680K.jtJ16gkkWHt3ppOBlY0XAvEiiIsYc08/Pf6orhSitOjlVO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$aMfBEEmFeKiIKxPgos3V/OBoSwYiKDA5nxuYHkbi26twi17EI32By");
        }
    }
}
