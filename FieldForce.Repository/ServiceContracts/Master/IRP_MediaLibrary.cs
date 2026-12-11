using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Master
{
    public interface IRP_MediaLibrary
    {
        List<MediaLibrary> Search(string parameterString, string connectionString, long sourceFormId = 0);
        DataTable GetById(decimal mediaId, string connectionString);
        long MediaLibraryInsertUpdate(MediaLibrary department, decimal entryUserMasterId, string entryVersion, string connectionString);
        long MediaFileInsertUpdate(MediaFile file, decimal entryUserMasterId, string connectionString, SqlDbConnection context = null);
        short Delete(decimal mediaId, decimal entryUserMasterId, string connectionString);
        short DetailsDelete( decimal mediaId, decimal entryUserMasterId, string connectionString);

    }
}
