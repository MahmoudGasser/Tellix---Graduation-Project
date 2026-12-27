using WebApplication1.Models;

namespace WebApplication1.Repositories
{
    public interface ICvRepository
    {
        Task AddAsync(CvProject project);
        Task<CvProject?> GetByIdAsync(Guid id);
    }
}
