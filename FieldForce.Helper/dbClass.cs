using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Helper
{
    public class dbClass
    {
        SqlConnection con = new SqlConnection();
        public SqlConnection getConn()
        {
            con.ConnectionString = Helpers.ConnectionString;
            return con;
        }

        public SqlConnection getConnLocal()
        {
            con.ConnectionString = Helpers.ConnectionString; //ConfigurationManager.ConnectionStrings["dbStringLocal"].ConnectionString;
            return con;
        }
    }
}
