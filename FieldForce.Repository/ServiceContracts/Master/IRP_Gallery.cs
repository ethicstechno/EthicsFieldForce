using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Master
{
    public interface IRP_Gallery
    {
        public long GalleryInsertUpdate(GalleryInsertUpdate gallery, decimal entryUserMasterId, string connectionString);
        public long GalleryDetailsInsertUpdate(GalleryDetailsInsertUpdate galleryDetails, decimal entryUserMasterId, string connectionString);
    }
}
