using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{
    public class GalleryInsertUpdate
    {
        public long GalleryId { get; set; }
        public string GalleryType { get; set; }
        public Int32 Status { get; set; }
        public List<GalleryDetailsInsertUpdate> GalleryDetails { get; set; }
    }
    public class GalleryDetailsInsertUpdate
    {
        public long GalleryImageId { get; set; }
        public long GalleryId { get; set; }
        public string GalleryFile { get; set; }
        public Int32 Status { get; set; }
    }
}
