using System.ComponentModel.DataAnnotations;

namespace WebApplication1.Models
{
    public class CvProject
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; } // passed from gateway
        [Required]
        public string GrapesJson { get; set; }
        public string HtmlOutput { get; set; }
        public string CssOutput { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
