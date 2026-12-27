using WebApplication1.Dto;

namespace WebApplication1.Services
{
    public interface ICvService
    {
        public Task<string> ConvertAsync(IFormFile file);
        public Task<CvProjectResponseDto> CreateAsync(CreateCvProjectDto dto);


    }
}
