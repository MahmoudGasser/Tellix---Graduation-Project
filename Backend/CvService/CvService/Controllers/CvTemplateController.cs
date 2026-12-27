using Gp.Dto;
using Gp.Models;
using Gp.Repositories;
using Microsoft.AspNetCore.Mvc;

[Route("api/[controller]")]
[ApiController]
public class CvTemplateController : ControllerBase
{
    private readonly ICvTemplateRepository _repo;
    public CvTemplateController(ICvTemplateRepository repo) => _repo = repo;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CVTemplate>>> GetAllTemps()
    {
        var templates = await _repo.GetTempsAsync();
        return Ok(templates);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetTempById(int id) => Ok(await _repo.GetTempByIdAsync(id));

    [HttpPost]
    public async Task<IActionResult> AddTemp([FromBody] CvTemplateDto template)
    {
        if (ModelState.IsValid)
        {
            var added = await _repo.AddTempAsync(template);
            return Ok(template);
        }
        else return BadRequest();

    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTemp(int id, [FromBody] CVTemplate template)
    {
        if (id != template.Id) return BadRequest();
        var updated = await _repo.UpdateTempAsync(template);
        return Ok(updated);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTemp(int id)
    {
        await _repo.DeleteTempByIdAsync(id);
        return Ok(id);
    }
}
