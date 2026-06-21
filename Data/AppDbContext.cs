using Microsoft.EntityFrameworkCore;
using deneme.Models;

namespace deneme.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<TodoTask> Tasks { get; set; } = null!;
    }
}
