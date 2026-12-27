using CvUserService.Models;
using Microsoft.EntityFrameworkCore;

namespace UserCvService.Data
{
    public class AppDbContext:DbContext
    {
        public AppDbContext(DbContextOptions options) : base(options) { }

        public DbSet<UserCv> userCvs {  get; set; }

    }
}
