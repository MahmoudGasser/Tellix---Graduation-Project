namespace Gp.Models
{
    public class CVTemplate
    {
    
        public int Id { get; set; }
        public string Name { get; set; }
        public string JsonContent { get; set; } 
        public string? PreviewImageUrl { get; set; }

        public bool IsActive { get; set; } = true;
    }

}
