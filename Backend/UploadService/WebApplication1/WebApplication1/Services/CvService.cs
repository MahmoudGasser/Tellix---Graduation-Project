using System.Security.Claims;
using System.Text;
using WebApplication1.Dto;
using WebApplication1.Models;
using WebApplication1.Repositories;
using Mammoth; 

namespace WebApplication1.Services
{
    public class CvService : ICvService
    {
        private readonly ICvRepository _repository;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public CvService(ICvRepository repository, IHttpContextAccessor accessor)
        {
            _repository = repository;
            _httpContextAccessor = accessor;
        }

        private string GetId()
        {
            return _httpContextAccessor.HttpContext?.User?
                           .FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        public async Task<CvProjectResponseDto> CreateAsync(CreateCvProjectDto dto)
        {
            var project = new CvProject
            {
                Id = Guid.NewGuid(),
                UserId = Guid.Parse(GetId() ?? throw new Exception("User ID not found in claims.")),
                GrapesJson = dto.GrapesJson,
                HtmlOutput = dto.HtmlOutput,
                CssOutput = dto.CssOutput,
                CreatedAt = DateTime.UtcNow
            };

            await _repository.AddAsync(project);

            return new CvProjectResponseDto
            {
                Id = project.Id,
                GrapesJson = project.GrapesJson,
                HtmlOutput = project.HtmlOutput,
                CssOutput = project.CssOutput,
                CreatedAt = project.CreatedAt
            };
        }

        public async Task<string> ConvertAsync(IFormFile file)
        {
            using var stream = file.OpenReadStream();

            var converter = new DocumentConverter()
                .AddStyleMap("p[style-name='Heading 1'] => h1.cv-title")
                .AddStyleMap("p[style-name='Heading 2'] => h2.cv-section")
                .AddStyleMap("p[style-name='ContactInfo'] => p.cv-contact");

            var result = converter.ConvertToHtml(stream);
            return result.Value;
        }
    }
}