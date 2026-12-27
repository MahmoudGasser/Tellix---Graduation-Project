namespace Gp.Dto
{
    public class CvTemplateDto
    {
        public string? Name { get; set; }
        //public string HtmlContent { get; set; }
        //public string CssContent { get; set; }
        public string JsonContent { get; set; }
        public bool IsActive { get; set; } = true;
        public string? PreviewImageUrl { get; set; }


    }
}
