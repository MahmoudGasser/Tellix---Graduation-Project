using System.ComponentModel.DataAnnotations;

namespace PortfolioService.DTOs
{
    public class SavePortfolioDto
    {
        [Required]
        public string TemplateId { get; set; }
        [Required]
        public string Data { get; set; }
        public string SectionsOrder { get; set; }
    }
}
