namespace WebApplication1.Dto
{
    public class CvProjectResponseDto
    {
        public Guid Id { get; set; }
        public string GrapesJson { get; set; }
        public string HtmlOutput { get; set; }
        public string CssOutput { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
