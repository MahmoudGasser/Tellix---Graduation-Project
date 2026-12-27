using Gp.Data;
using Gp.Dto;
using Gp.Models;
using Gp.Repositories;
using Microsoft.EntityFrameworkCore;

public class CvTemplateRepository : ICvTemplateRepository
{
    private readonly AppDbContext _context;
    public CvTemplateRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<CVTemplate>> GetTempsAsync()
    {

        return await _context.cVTemplates.Where(t => t.IsActive).ToListAsync();
    }

    public async Task<CVTemplate> GetTempByIdAsync(int id) =>
        await _context.cVTemplates.FindAsync(id);

    public async Task<CvTemplateDto> AddTempAsync(CvTemplateDto template)
    {
        var cvtemp = new CVTemplate
        {
            Name = template.Name,
            IsActive = template.IsActive,
            JsonContent = template.JsonContent
        };
        await _context.cVTemplates.AddAsync(cvtemp);
        await _context.SaveChangesAsync();
        return template;
    }

    public async Task<CVTemplate> UpdateTempAsync(CVTemplate template)
    {
        var existing = await _context.cVTemplates.FindAsync(template.Id);
        if (existing == null) return null; // or throw an exception
        existing.Name = template.Name;
      
        existing.JsonContent = template.JsonContent;
        existing.IsActive = template.IsActive;

        await _context.SaveChangesAsync();
        return existing;
    }


    public async Task DeleteTempByIdAsync(int id)
    {
        var temp = await _context.cVTemplates.FindAsync(id);
        if (temp != null)
        {
            _context.cVTemplates.Remove(temp);
            await _context.SaveChangesAsync();
        }
    }
}
