using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Gallery
{
    public class GallerySearchDetail
    {
        public long MediaId { get; set; }
        public long MediaType { get; set; }
        public string MediaName { get; set; }
        public string Description { get; set; }
        public string FileName { get; set; }
        public string FilePath { get; set; }
        public string EntryDateTime { get; set; }
        public string EditDateTime { get; set; }
       // public List<GalleryDetailsAdd> MediaDetails { get; set; } = new List<GalleryDetailsAdd>();
    }

    //public class GalleryDetailsAdd
    //{
    //    public long MediaFileId { get; set; }
    //    public long MediaId { get; set; }
    //    public string FileName { get; set; }
    //    public string FilePath { get; set; }        
    //}
}
