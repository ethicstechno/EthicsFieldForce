using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Data.SqlClient;
using System.Data;


namespace FieldForceWeb.Helper
{
    public class DataAccess
    {
        public DataAccess()
        {
            //Write something for constructor if any
        }

        #region "Global Variables"
        SqlCommand cmd = new SqlCommand();
        SqlConnection cn = new SqlConnection();
        SqlDataAdapter adp = new SqlDataAdapter();
        SqlDataReader dr = default(SqlDataReader);
        dbClass DB = new dbClass();
        #endregion


        /// <summary>
        /// Create By : Satish Siddhantar
        /// Create On : 14-Apr-2015
        /// This is for handling table type parameter
        /// </summary>
        /// <param name="arrParameters"></param>
        /// <param name="dtData"></param>
        /// <returns></returns>
        public string ExcNonQueryWithTwoTableParameter(ref string[] arrParameters, DataTable dtData, DataTable dtData2, bool isFirstOutput = true)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;
                    arr = arrParameters[i].Split('~');
                    if (arr[1].ToString().ToLower() == "table")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData);
                    }
                    else if (arr[1].ToString().ToLower() == "table2")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData2);
                    }
                    else if (i == 1 & isFirstOutput)
                    {
                        cmd.Parameters.Add(arr[0], SqlDbType.Int).Direction = ParameterDirection.Output;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue(arr[0], arr[1]);
                    }
                }
                cmd.ExecuteNonQuery();
                if (isFirstOutput)
                {
                    if (Convert.ToInt64(cmd.Parameters[0].Value) > 0)
                    {
                        arrParameters[1] = cmd.Parameters[0].Value.ToString();
                    }
                }
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }

        /// <summary>
        /// Create By : Satish Siddhantar
        /// Create On : 07-Dec-2020
        /// This is for handling table type parameter with 4 numbers
        /// </summary>
        /// <param name="arrParameters"></param>
        /// <param name="dtData"></param>
        /// <returns></returns>
        public string ExcNonQueryWithFourTableParameter(ref string[] arrParameters, DataTable dtData, DataTable dtData2, DataTable dtData3, DataTable dtData4, DataTable dtData5, bool isFirstOutput = true)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;
                    arr = arrParameters[i].Split('~');
                    if (arr[1].ToString().ToLower() == "table1")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData);
                    }
                    else if (arr[1].ToString().ToLower() == "table2")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData2);
                    }
                    else if (arr[1].ToString().ToLower() == "table3")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData3);
                    }
                    else if (arr[1].ToString().ToLower() == "table4")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData4);
                    }
                    else if (arr[1].ToString().ToLower() == "table5")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData5);
                    }
                    else if (i == 1 & isFirstOutput)
                    {
                        cmd.Parameters.Add(arr[0], SqlDbType.Int).Direction = ParameterDirection.Output;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue(arr[0], arr[1]);
                    }
                }
                cmd.ExecuteNonQuery();
                if (isFirstOutput)
                {
                    if (Convert.ToInt64(cmd.Parameters[0].Value) > 0)
                    {
                        arrParameters[1] = cmd.Parameters[0].Value.ToString();
                    }
                }
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }

        /// <summary>
        /// Create By : Satish Siddhantar
        /// Create On : 14-Apr-2015
        /// This is for handling table type parameter
        /// </summary>
        /// <param name="arrParameters"></param>
        /// <param name="dtData"></param>
        /// <returns></returns>
        public string ExcNonQueryWithTableParameter(ref string[] arrParameters, DataTable dtData)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;
                    arr = arrParameters[i].Split('~');
                    if (arr[1].ToString().ToLower() == "table")
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData);
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue(arr[0], arr[1]);
                    }
                }
                cmd.ExecuteNonQuery();
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }
        /// <summary>
        /// Create By : Satish Siddhantar
        /// Create On : 14-Apr-2015
        /// This is for handling table type parameter
        /// </summary>
        /// <param name="arrParameters"></param>
        /// <param name="dtData"></param>
        /// <returns></returns>
        public string ExcNonQueryWithTableParameter(ref string[] arrParameters, DataTable dtData, bool isFirstOutput = true)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;
                    arr = arrParameters[i].Split('~');
                    if (arr[1].ToString().ToLower().Contains("table"))
                    {
                        cmd.Parameters.AddWithValue(arr[0], dtData);
                    }
                    else
                    {
                        if (i == 1 & isFirstOutput)
                        {
                            cmd.Parameters.Add(arr[0], SqlDbType.Int).Direction = ParameterDirection.Output;
                        }
                        else
                        {
                            cmd.Parameters.AddWithValue(arr[0], arr[1]);
                        }
                    }
                }
                cmd.ExecuteNonQuery();
                if (isFirstOutput)
                {
                    if (Convert.ToInt64(cmd.Parameters[0].Value) > 0)
                    {
                        arrParameters[1] = cmd.Parameters[0].Value.ToString();
                    }
                }
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }

        public string ExcNonQuery(ref string[] arrParameters, bool isFirstOutput = true)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;
                    if (arrParameters[0] == "Insert_SMS" | arrParameters[0] == "spFrenchiseMasterDetail_Add")
                    {
                        arr = arrParameters[i].Split('~');
                    }
                    else
                    {
                        arr = arrParameters[i].Split('~');
                    }

                    if (i == 1 & isFirstOutput)
                    {
                        cmd.Parameters.Add(arr[0], SqlDbType.Int).Direction = ParameterDirection.Output;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue(arr[0], arr[1]);
                    }
                }
                cmd.ExecuteNonQuery();
                if (isFirstOutput)
                {
                    if (Convert.ToInt64(cmd.Parameters[0].Value) > 0)
                    {
                        arrParameters[1] = cmd.Parameters[0].Value.ToString();
                    }
                }
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }

        public string ExcNonQueryDiffDelemeter(ref string[] arrParameters, bool isFirstOutput = true)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;

                    arr = arrParameters[i].Split('^');

                    if (i == 1 & isFirstOutput)
                    {
                        cmd.Parameters.Add(arr[0], SqlDbType.Int).Direction = ParameterDirection.Output;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue(arr[0], arr[1]);
                    }
                }
                cmd.ExecuteNonQuery();
                if (isFirstOutput)
                {
                    if (Convert.ToInt64(cmd.Parameters[0].Value) > 0)
                    {
                        arrParameters[1] = cmd.Parameters[0].Value.ToString();
                    }
                }
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }

        public string ExcNonQuery(ref string[] arrParameters, bool isFirstOutput = true, bool IsDocument = false, byte[] myByte = null)
        {
            try
            {
                if (arrParameters == null)
                {
                    return "F :Data is not saved, please retry.";
                }

                cn = DB.getConn();
                cmd = new SqlCommand();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = null;
                    if (arrParameters[0] == "Insert_SMS" | arrParameters[0] == "spFrenchiseMasterDetail_Add")
                    {
                        arr = arrParameters[i].Split('~');
                    }
                    else
                    {
                        arr = arrParameters[i].Split('~');
                    }
                    if (i == 1 & isFirstOutput)
                    {
                        cmd.Parameters.Add(arr[0], SqlDbType.Int).Direction = ParameterDirection.Output;
                    }
                    else if (arr[1] == "IsDocument")
                    {
                        cmd.Parameters.Add(arr[0], SqlDbType.VarBinary).Value = myByte;
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue(arr[0], arr[1]);
                    }
                }
                cmd.ExecuteNonQuery();
                if (isFirstOutput)
                {
                    if (Convert.ToInt64(cmd.Parameters[0].Value) > 0)
                    {
                        arrParameters[1] = cmd.Parameters[0].Value.ToString();
                    }
                }
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return "F : " + SqlEx.Message;
                //Process failed, please retry."
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return "S :Data Proceed Successfully.";
        }

        public SqlDataReader getDR(string[] arrParameters)
        {
            try
            {
                if (arrParameters == null)
                {
                    return null;
                }
                cn = DB.getConn();

                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i <= arrParameters.Length; i++)
                {
                    string[] arr = arrParameters[i].Split('~');
                    cmd.Parameters.AddWithValue(arr[0], arr[1]);
                }
                dr = cmd.ExecuteReader(CommandBehavior.CloseConnection);

                cmd.ExecuteNonQuery();
                cmd.Parameters.Clear();

            }
            catch (SqlException SqlEx)
            {
                return null;
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return dr;
        }

        public SqlDataReader getDRsql(string sqlString)
        {
            try
            {
                if (string.IsNullOrEmpty(sqlString.ToString().Trim()))
                {
                    return null;
                }
                cn = DB.getConn();
                cmd.CommandText = sqlString;
                cmd.CommandType = CommandType.Text;
                cmd.Connection = cn;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                dr = cmd.ExecuteReader(CommandBehavior.CloseConnection);

                cmd.ExecuteNonQuery();
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return null;
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return dr;
        }

        public DataTable getListAllData(string[] arrParameters)
        {
            DataTable tblData = new DataTable();
            try
            {
                cmd = new SqlCommand();
                if (arrParameters == null)
                {
                    return null;
                }
                cn = DB.getConn();
                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;
                adp.SelectCommand = cmd;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = arrParameters[i].Split('~');
                    cmd.Parameters.AddWithValue(arr[0], arr[1]);
                }
                adp.Fill(tblData);
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return null;
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return tblData;
        }

        public DataSet getListAllDataSet(string[] arrParameters)
        {
            DataSet tblData = new DataSet();
            try
            {
                cmd = new SqlCommand();
                if (arrParameters == null)
                {
                    return null;
                }
                cn = DB.getConn();

                cmd.CommandText = arrParameters[0];
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Connection = cn;
                adp.SelectCommand = cmd;

                if (cn.State == ConnectionState.Closed)
                    cn.Open();

                int i = 0;
                for (i = 1; i < arrParameters.Length; i++)
                {
                    string[] arr = arrParameters[i].Split('~');
                    cmd.Parameters.AddWithValue(arr[0], arr[1]);
                }
                adp.Fill(tblData);
                cmd.Parameters.Clear();
            }
            catch (SqlException SqlEx)
            {
                return null;
            }
            finally
            {
                cn.Close();
                if ((cmd != null))
                    cmd = null;
            }
            return tblData;
        }
    }
}
