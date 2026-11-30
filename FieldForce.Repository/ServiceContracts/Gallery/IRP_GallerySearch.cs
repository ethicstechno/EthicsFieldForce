using FieldForceWeb.Model.CatalogueDetails;
using FieldForceWeb.Model.Gallery;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Gallery
{
    public interface IRP_GallerySearch
    {

        //List<GallerySearchDetail> GalleryListing(int type, string connectionString);

        DataTable GalleryListing(int type, string connectionString, string entryDateTime, string editDateTime);//, string editDateTime
    }

}
