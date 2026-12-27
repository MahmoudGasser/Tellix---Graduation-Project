using CvUserService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UserCvService.Repositories;

namespace UserCvService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]

    public class UserCvController : ControllerBase
    {
        private readonly IUserCvRepo _repo;
        public UserCvController(IUserCvRepo repo)
        {
            _repo = repo;
        }
        private string GetUserId() => User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty;
        [HttpGet]
        public async Task<IActionResult> GetUserCvs()
        {
            var userId = GetUserId();
            var cvs = await _repo.GetCvsByUserIdAsync(userId);
            return Ok(cvs);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetCv(int id)
        {
            var userId = GetUserId();

            var cv = await _repo.GetByIdAsync(id);

            if (cv == null)
                return NotFound();

            if (cv.UserId != userId)
                return Forbid();

            return Ok(cv);
        }

        [HttpPost]
        public async Task<IActionResult> Create(UserCv model)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            model.UserId = userId;

            await _repo.AddUserCvAsync(model);

            return Ok(model);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteUserCv(int id)
        {
            var userId = GetUserId();
            var cv = await _repo.GetByIdAsync(id);
            if (cv == null) return NotFound();
            if (cv.UserId != userId) return Forbid();

            await _repo.DeleteByIdAsync(id);
            return Ok();
        }
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UserCv model)
        {
            var userId = GetUserId();

            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                return NotFound();

            if (existing.UserId != userId)
                return Forbid();

            // ✅ VERY IMPORTANT
            existing.JsonContent = model.JsonContent;
            existing.TemplateId = model.TemplateId;
            existing.AtsScore = model.AtsScore;
            existing.PreviewImageUrl = model.PreviewImageUrl;

            await _repo.UpdateUserCvAsync(existing);

            return Ok(existing);
        }
    }
}
