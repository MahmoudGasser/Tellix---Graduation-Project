namespace CvUserService.Models
{
    public class UserCv
    {
        public int Id { get; set; }
        public string? UserId { get; set; }
        public int TemplateId { get; set; }
        public string JsonContent { get; set; }
        public int AtsScore { get; set; }
        public string? PreviewImageUrl { get; set; }
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
