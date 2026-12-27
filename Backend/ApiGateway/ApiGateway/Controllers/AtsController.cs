using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace ApiGateway.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AtsController : ControllerBase
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AtsController> _logger;

    public AtsController(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<AtsController> logger)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    // POST /api/ats/analyze
    [HttpPost("analyze")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> Analyze(
        IFormFile cv,
        [FromForm] string jd_text,
        CancellationToken ct)
    {
        if (cv is null || cv.Length == 0)
            return BadRequest(new { error = "CV file is required." });

        if (string.IsNullOrWhiteSpace(jd_text))
            return BadRequest(new { error = "Job description text is required." });

        var allowedExtensions = new[] { ".pdf", ".doc", ".docx" };
        var ext = Path.GetExtension(cv.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(ext))
            return BadRequest(new { error = "Only PDF, DOC, and DOCX files are accepted." });

        var cvParserUrl = _configuration["DownstreamServices:CvParser"] ?? "http://localhost:8001";
        var jdParserUrl = _configuration["DownstreamServices:JdParser"] ?? "http://localhost:8002";
        var atsScorerUrl = _configuration["DownstreamServices:AtsScorer"] ?? "http://localhost:8003";

        async Task<JsonDocument> ParseCvAsync()
        {
            _logger.LogInformation("Sending CV to CV Parser at {Url}", cvParserUrl);
            using var cvClient = _httpClientFactory.CreateClient();

            cvClient.Timeout = TimeSpan.FromMinutes(5);
            cvClient.DefaultRequestHeaders.Add("ngrok-skip-browser-warning", "true");

            using var cvContent = new MultipartFormDataContent();
            using var cvStream = cv.OpenReadStream();
            var fileContent = new StreamContent(cvStream);
            fileContent.Headers.ContentType = MediaTypeHeaderValue.Parse(cv.ContentType ?? "application/octet-stream");
            cvContent.Add(fileContent, "file", cv.FileName);

            var cvResponse = await cvClient.PostAsync($"{cvParserUrl}/parse", cvContent, ct);
            if (!cvResponse.IsSuccessStatusCode)
            {
                var errBody = await cvResponse.Content.ReadAsStringAsync(ct);
                throw new Exception($"CV Parser returned {cvResponse.StatusCode}: {errBody}");
            }

            var cvResponseBody = await cvResponse.Content.ReadAsStringAsync(ct);
            return JsonDocument.Parse(cvResponseBody);
        }

        async Task<JsonDocument> ParseJdAsync()
        {
            _logger.LogInformation("Sending JD to JD Parser at {Url}", jdParserUrl);
            using var jdClient = _httpClientFactory.CreateClient();

            jdClient.Timeout = TimeSpan.FromMinutes(5);
            jdClient.DefaultRequestHeaders.Add("ngrok-skip-browser-warning", "true");

            var jdContent = new FormUrlEncodedContent(new[]
            {
                new KeyValuePair<string, string>("jd_text", jd_text)
            });

            var jdResponse = await jdClient.PostAsync($"{jdParserUrl}/parse-jd", jdContent, ct);
            if (!jdResponse.IsSuccessStatusCode)
            {
                var errBody = await jdResponse.Content.ReadAsStringAsync(ct);
                throw new Exception($"JD Parser returned {jdResponse.StatusCode}: {errBody}");
            }

            var jdResponseBody = await jdResponse.Content.ReadAsStringAsync(ct);
            return JsonDocument.Parse(jdResponseBody);
        }


        JsonDocument cvJson;
        JsonDocument jdJson;

        try
        {
            var cvTask = ParseCvAsync();
            var jdTask = ParseJdAsync();

            await Task.WhenAll(cvTask, jdTask);

            cvJson = await cvTask;
            jdJson = await jdTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed during concurrent parsing of CV and JD");
            return StatusCode(502, new { error = "Parsing service failed.", detail = ex.Message });
        }

        _logger.LogInformation("Sending parsed CV + JD to ATS Scorer at {Url}", atsScorerUrl);

        string atsResponseBody;
        try
        {
            using var atsClient = _httpClientFactory.CreateClient();

            atsClient.Timeout = TimeSpan.FromMinutes(5);
            atsClient.DefaultRequestHeaders.Add("ngrok-skip-browser-warning", "true");

            var atsPayload = JsonSerializer.Serialize(new
            {
                resume_data = cvJson.RootElement,
                jd_data = jdJson.RootElement
            });
            using var atsContent = new StringContent(atsPayload, Encoding.UTF8, "application/json");

            var atsResponse = await atsClient.PostAsync($"{atsScorerUrl}/score", atsContent, ct);
            if (!atsResponse.IsSuccessStatusCode)
            {
                var errBody = await atsResponse.Content.ReadAsStringAsync(ct);
                _logger.LogError("ATS Scorer returned {Status}: {Body}", atsResponse.StatusCode, errBody);
                return StatusCode(502, new { error = "ATS scoring service failed.", detail = errBody });
            }

            atsResponseBody = await atsResponse.Content.ReadAsStringAsync(ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to reach ATS Scorer");
            return StatusCode(502, new { error = "Could not reach ATS scoring service.", detail = ex.Message });
        }

        return Content(atsResponseBody, "application/json");
    }

    [HttpGet("health")]
    public async Task<IActionResult> Health(CancellationToken ct)
    {
        var cvParserUrl = _configuration["DownstreamServices:CvParser"] ?? "http://localhost:8001";
        var jdParserUrl = _configuration["DownstreamServices:JdParser"] ?? "http://localhost:8002";
        var atsScorerUrl = _configuration["DownstreamServices:AtsScorer"] ?? "http://localhost:8003";

        async Task<string> Ping(string name, string baseUrl)
        {
            try
            {
                using var c = _httpClientFactory.CreateClient();
                c.Timeout = TimeSpan.FromSeconds(4);
                c.DefaultRequestHeaders.Add("ngrok-skip-browser-warning", "true");

                var r = await c.GetAsync($"{baseUrl}/", ct);
                return r.IsSuccessStatusCode ? "ok" : $"http_{(int)r.StatusCode}";
            }
            catch { return "unreachable"; }
        }

        return Ok(new
        {
            gateway = "ok",
            cv_parser = await Ping("cv_parser", cvParserUrl),
            jd_parser = await Ping("jd_parser", jdParserUrl),
            ats_scorer = await Ping("ats_scorer", atsScorerUrl),
        });
    }
}
