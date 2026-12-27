using Microsoft.EntityFrameworkCore;
using WebApplication1.data;
using WebApplication1.Models;

namespace WebApplication1.Repositories
{
    public class CvRepository : ICvRepository
    {
        private readonly AppDbContext _context;

        public CvRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(CvProject project)
        {
            _context.CvProjects.Add(project);
            await _context.SaveChangesAsync();
        }

        public async Task<CvProject?> GetByIdAsync(Guid id)
        {
            return await _context.CvProjects
                .FirstOrDefaultAsync(x => x.Id == id);
        }
    }
}