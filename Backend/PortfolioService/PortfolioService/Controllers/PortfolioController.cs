using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioService.Data;
using PortfolioService.DTOs;
using PortfolioService.Models;
using System.Security.Claims;

namespace PortfolioService.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class PortfolioController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PortfolioController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Create
        [HttpPost("save")]
        public async Task<IActionResult> Save([FromBody] SavePortfolioDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized();

            var portfolio = new Portfolio
            {
                UserId = userId,
                TemplateId = dto.TemplateId,
                Data = dto.Data,
                SectionsOrder = dto.SectionsOrder,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Portfolios.Add(portfolio);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Created successfully", id = portfolio.Id });
        }

        // Update
        [HttpPut("save/{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] SavePortfolioDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized();

            var portfolio = await _context.Portfolios
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (portfolio == null)
                return NotFound(new { message = "Portfolio not found" });

            portfolio.TemplateId = dto.TemplateId;
            portfolio.Data = dto.Data;
            portfolio.SectionsOrder = dto.SectionsOrder;
            portfolio.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Updated successfully" });
        }

        // Delete
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized();

            var portfolio = await _context.Portfolios
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (portfolio == null)
                return NotFound(new { message = "Portfolio not found" });

            _context.Portfolios.Remove(portfolio);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Deleted successfully" });
        }

        // all user portfolios
        [HttpGet("load")]
        public async Task<IActionResult> Load()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized();

            var portfolios = await _context.Portfolios
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.UpdatedAt)
                .ToListAsync();

            return Ok(portfolios);
        }

        // get portfolio by id
        [HttpGet("load/{id}")]
        public async Task<IActionResult> LoadById(int id)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized();

            var portfolio = await _context.Portfolios
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (portfolio == null)
                return NotFound(new { message = "Portfolio not found" });

            return Ok(portfolio);
        }

        [HttpGet("load-by-template/{templateId}")]
        public async Task<IActionResult> LoadByTemplate(string templateId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (userId == null)
                return Unauthorized();

            var portfolio = await _context.Portfolios
                .Where(p => p.UserId == userId && p.TemplateId == templateId)
                .OrderByDescending(p => p.UpdatedAt)
                .FirstOrDefaultAsync();

            if (portfolio == null)
                return NotFound();

            return Ok(portfolio);
        }
    }
}
