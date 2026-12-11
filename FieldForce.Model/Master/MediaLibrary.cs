using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{
    public class MediaLibrary
    {
        public long MediaId { get; set; }
        public string MediaName { get; set; }
        public string MediaType { get; set; }
        public string Description { get; set; }
        public bool Status { get; set; }
        public long SourceFormId { get; set; } = 232;
        public List<MediaFile> MediaFiles { get; set; }
    }
    public class MediaFile
    {
        public long MediaFileId { get; set; }
        public string FileName { get; set; }
        public string FilePath { get; set; }
        public bool Status { get; set; }
        public long MediaId { get; set; }
        public string EntryDatetime { get; set; }
    }
}
