using Gp.Models;
using Gp.Dto;

namespace Gp.Repositories
{
    public interface ICvTemplateRepository
    {
        Task<IEnumerable<CVTemplate>> GetTempsAsync();
        Task<CVTemplate> GetTempByIdAsync(int id);
        Task<CvTemplateDto> AddTempAsync(CvTemplateDto template);
        Task<CVTemplate> UpdateTempAsync(CVTemplate template);
        Task DeleteTempByIdAsync(int id);
    }
}
