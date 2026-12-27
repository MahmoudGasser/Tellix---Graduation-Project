using DocumentFormat.OpenXml.Bibliography;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Models;

namespace WebApplication1.data
{
    public class AppDbContext:DbContext
    {
        public AppDbContext(DbContextOptions options):base(options)
        {
        }
        public DbSet<CvProject> CvProjects { get; set; }

    }
}
