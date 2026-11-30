using FieldForceWeb.Helper;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Reflection.Metadata;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository
{
    public class SqlDbConnection
    {
        #region Private Variables
        SqlConnection oSqlConnection;
        SqlCommand oSqlCommand;
        SqlDataAdapter oSqlDataAdapter;
        SqlTransaction oSqlTransaction;
        #endregion
        #region Enums
        public enum ExecuteMethod
        {
            NonQuery,
            Scaler,
            Reader
        }
        #endregion

        #region Constructor
        public SqlDbConnection()
        {
            oSqlConnection = new SqlConnection();
            oSqlCommand = new SqlCommand();
            oSqlDataAdapter = new SqlDataAdapter();
        }
        #endregion

        #region Private Methods
        public void CreateConnection(string connectionString)
        {
            try
            {
                if (oSqlConnection == null)
                {
                    oSqlConnection = new SqlConnection();
                }
                oSqlConnection.ConnectionString = connectionString;
                if (oSqlConnection.State == ConnectionState.Closed)
                {
                    oSqlConnection.Open();
                }
                oSqlCommand = new SqlCommand();
                oSqlDataAdapter = new SqlDataAdapter();
            }
            catch (Exception)
            {
                throw;
            }
        }

        private void DisposeTransaction()
        {
            try
            {
                oSqlTransaction.Dispose();
                oSqlTransaction = null;
            }
            catch (Exception)
            {
                throw;
            }
        }

        private bool EnabledTransaction()
        {
            try
            {
                if (oSqlTransaction != null)
                {
                    return true;
                }
                return false;
            }
            catch (Exception)
            {
                throw;
            }
        }

        private void Disconnect(SqlConnection connection)
        {
            try
            {
                if (oSqlCommand != null)
                {
                    oSqlCommand.Dispose();
                    oSqlCommand = null;
                }

                if (oSqlDataAdapter != null)
                {
                    oSqlDataAdapter.Dispose();
                    oSqlDataAdapter = null;
                }

                if (oSqlTransaction != null)
                {
                    oSqlTransaction.Dispose();
                    oSqlTransaction = null;
                }

                if (oSqlConnection.State == ConnectionState.Open)
                {
                    oSqlConnection.Close();
                    oSqlConnection.Dispose();
                    oSqlConnection = null;
                }
                else
                {
                    oSqlConnection = null;
                }
            }
            catch (Exception)
            {
                throw;
            }
        }

        private void ClearParameter(Parameter oParameter)
        {
            if (oParameter != null)
            {
                if (oParameter.ParameterCollection != null)
                {
                    oParameter.ParameterCollection.Clear();
                }
                oParameter.ParameterCollection = null;
                oParameter = null;
            }
        }

        private List<SqlParameter> CreateParameter(Parameter oParameter)
        {
            try
            {
                if (oParameter != null)
                {
                    List<SqlParameter> lstSqlParameter = new List<SqlParameter>();
                    foreach (SqlDbParameter oSqlDbParameter in oParameter.ParameterCollection)
                    {
                        SqlParameter oSqlParameter = new SqlParameter(oSqlDbParameter.ParameterName, oSqlDbParameter.ParameterType);
                        oSqlParameter.Value = oSqlDbParameter.ParameterValue;
                        oSqlParameter.Direction = oSqlDbParameter.ParameterDirection;
                        lstSqlParameter.Add(oSqlParameter);
                    }
                    ClearParameter(oParameter);
                    return lstSqlParameter;
                }
                return null;
            }
            catch (Exception)
            {
                throw;
            }
        }

        #endregion

        #region Public Methods
        public bool ConnectServer(string connectionString)
        {
            try
            {
                if (oSqlConnection == null)
                {
                    oSqlConnection = new SqlConnection();
                }
                oSqlConnection.ConnectionString = connectionString;
                if (oSqlConnection.State == ConnectionState.Closed)
                {
                    oSqlConnection.Open();
                    return true;
                }
                return false;
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                if (oSqlConnection.State == ConnectionState.Open)
                {
                    oSqlConnection.Close();
                    oSqlConnection.Dispose();
                }
                oSqlConnection = null;
            }

        }

        public void BeginTransaction(string connectionString, IsolationLevel oIsolationLevel)
        {
            try
            {
                if (oSqlTransaction == null)
                {
                    CreateConnection(connectionString);
                    oSqlTransaction = oSqlConnection.BeginTransaction(oIsolationLevel);
                }
            }
            catch (Exception)
            {
                throw;
            }
        }

        public void RollbackTransaction()
        {
            try
            {
                oSqlTransaction.Rollback();
                DisposeTransaction();
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                Disconnect(oSqlConnection);
            }
        }
        public void CommitTransaction()
        {
            try
            {
                oSqlTransaction.Commit();
                DisposeTransaction();
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                Disconnect(oSqlConnection);
            }
        }

        public ArrayList ExecuteNonQuery(string connectionString, Parameter parameter, int timeOut = 500)
        {

            ArrayList oArrayList = new ArrayList();
            try
            {
                List<SqlParameter> sqlParameters = CreateParameter(parameter);
                if (!EnabledTransaction())
                {
                    CreateConnection(connectionString);
                }
                oSqlCommand.CommandText = parameter.CommandText;
                oSqlCommand.CommandTimeout = timeOut;
                oSqlCommand.Connection = oSqlConnection;

                if (parameter.CommandType == CommandType.StoredProcedure)
                {
                    oSqlCommand.CommandType = CommandType.StoredProcedure;
                    foreach (SqlParameter sqlParameter in sqlParameters)
                    {
                        if (sqlParameter != null)
                        {
                            if ((sqlParameter.DbType == DbType.String || sqlParameter.DbType == DbType.AnsiString)
                                && sqlParameter.Direction == ParameterDirection.Output)
                            {
                                sqlParameter.Size = 1000;
                            }

                            oSqlCommand.Parameters.Add(sqlParameter);
                        }
                    }
                }
                else if (parameter.CommandType == CommandType.Text)
                {
                    oSqlCommand.CommandType = CommandType.Text;
                }
                else
                {
                    //Do Nothig
                }

                if (EnabledTransaction())
                {
                    oSqlCommand.Transaction = oSqlTransaction;
                }
                oSqlCommand.ExecuteNonQuery();
                oArrayList.Clear();
                foreach (SqlParameter iParam in sqlParameters)
                {
                    if (iParam.Direction == ParameterDirection.Output
                        || iParam.Direction == ParameterDirection.InputOutput
                        || iParam.Direction == ParameterDirection.ReturnValue)
                    {
                        oArrayList.Add(iParam.Value);
                    }
                }

            }
            catch (Exception e)
            {
                throw;
            }
            finally
            {
                if (!EnabledTransaction())
                {
                    Disconnect(oSqlConnection);
                }
                else
                {
                    oSqlCommand = new SqlCommand();
                }

            }
            return oArrayList;
        }

        public void FillDataSet(string connectionString, DataSet dataSet, Parameter parameter, int timeOut = 500)
        {
            try
            {
                List<SqlParameter> sqlParameters = CreateParameter(parameter);
                CreateConnection(connectionString);
                oSqlCommand.CommandText = parameter.CommandText;
                oSqlCommand.CommandType = parameter.CommandType;
                oSqlCommand.CommandTimeout = timeOut;
                oSqlCommand.Connection = oSqlConnection;

                if (parameter.CommandType == CommandType.StoredProcedure)
                {
                    foreach (SqlParameter sqlParameter in sqlParameters)
                    {
                        if (sqlParameter != null)
                        {
                            oSqlCommand.Parameters.Add(sqlParameter);
                        }
                    }
                }

                oSqlDataAdapter.SelectCommand = oSqlCommand;
                oSqlDataAdapter.Fill(dataSet);
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                Disconnect(oSqlConnection);
            }
        }

        public void FillDataTable(string connectionString, DataTable dataTable, Parameter parameter, int timeOut = 500)
        {
            try
            {
                List<SqlParameter> sqlParameters = CreateParameter(parameter);
                CreateConnection(connectionString);
                oSqlCommand.CommandText = parameter.CommandText;
                oSqlCommand.CommandType = parameter.CommandType;
                oSqlCommand.CommandTimeout = timeOut;
                oSqlCommand.Connection = oSqlConnection;

                if (parameter.CommandType == CommandType.StoredProcedure)
                {
                    foreach (SqlParameter sqlParameter in sqlParameters)
                    {
                        if (sqlParameter != null)
                        {
                            oSqlCommand.Parameters.Add(sqlParameter);
                        }
                    }
                }
                oSqlDataAdapter.SelectCommand = oSqlCommand;
                oSqlDataAdapter.Fill(dataTable);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                throw ex;
            }
            finally
            {
                Disconnect(oSqlConnection);
            }
        }

        public object ExecuteQuery(string connectionString, ExecuteMethod executeMethod, Parameter parameter, int timeOut = 500)
        {
            try
            {
                object obj = null;
                List<SqlParameter> sqlParameters = CreateParameter(parameter);
                if (!EnabledTransaction())
                {
                    CreateConnection(connectionString);
                }
                oSqlCommand.CommandText = parameter.CommandText;
                oSqlCommand.CommandType = parameter.CommandType;
                oSqlCommand.CommandTimeout = timeOut;
                oSqlCommand.Connection = oSqlConnection;

                if (EnabledTransaction())
                {
                    oSqlCommand.Transaction = oSqlTransaction;
                }

                switch (executeMethod)
                {
                    case ExecuteMethod.NonQuery:
                        string[] scripts = oSqlCommand.CommandText.ToString().Split(new string[] { "GO\r\n", "GO\t" }, StringSplitOptions.RemoveEmptyEntries);
                        foreach (string script in scripts)
                        {
                            oSqlCommand.CommandText = script.Replace("GO", "");
                            obj = oSqlCommand.ExecuteNonQuery();
                        }
                        break;
                    case ExecuteMethod.Scaler:
                        obj = oSqlCommand.ExecuteScalar();
                        break;
                    case ExecuteMethod.Reader:
                        DataTable dTabel = new DataTable();
                        oSqlDataAdapter.SelectCommand = oSqlCommand;
                        oSqlDataAdapter.Fill(dTabel);
                        obj = dTabel;
                        break;
                }
                return obj;
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                if (!EnabledTransaction())
                {
                    Disconnect(oSqlConnection);
                }
            }
        }
        #endregion
    }
}
