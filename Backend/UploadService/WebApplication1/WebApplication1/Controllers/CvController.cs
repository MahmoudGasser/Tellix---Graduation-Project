using Mammoth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Reflection.Metadata;
using WebApplication1.Dto;
using WebApplication1.Services;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] 
    public class CvController : ControllerBase
    {
        private readonly ICvService _cvService;

        public CvController(ICvService cvService)
        {
            _cvService = cvService;
        }

        [HttpPost("create")]
        public async Task<IActionResult> Create(CreateCvProjectDto dto)
        {
            var result = await _cvService.CreateAsync(dto);
            return Ok(result);
        }
        [HttpPost("convert")]
        public IActionResult Convert(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("File is empty.");

            if (!file.FileName.EndsWith(".docx"))
                return BadRequest("Only .docx files are supported.");

            try
            {
                using var stream = file.OpenReadStream();

                // ✅ Initialize Mammoth Converter
                var converter = new DocumentConverter();

                // ✅ Convert to HTML
                var result = converter.ConvertToHtml(stream);

                // The HTML content is in result.Value
                var html = result.Value;

                // Optional: Check for warnings (like missing images/unsupported styles)
                var warnings = result.Warnings;

                return Ok(new { html });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Conversion failed: {ex.Message}");
            }
        }
    }
}