namespace FieldForceWeb.Model.Common
{
    public class GlobalSearchResult
    {
        public string Module { get; set; } = string.Empty;
        public long Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Subtitle { get; set; }
        public long FormId { get; set; }
        public string PageName { get; set; } = string.Empty;
        public string? PageDescription { get; set; }
        public string? NavigationPath { get; set; }
    }
}
