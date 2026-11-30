using System;
using System.Collections;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository
{
    public class Parameter
    {
        #region Private Properties
        private ArrayList _parameterCollection;
        private string _commandText;
        private CommandType _commandType;
        private int _timeOut;
        #endregion

        #region Constructor
        public Parameter()
        {
            _parameterCollection = new ArrayList();
        }
        #endregion

        #region Public Properties
        public ArrayList ParameterCollection
        {
            get
            {
                return _parameterCollection;
            }

            set
            {
                _parameterCollection = value;
            }
        }

        public string CommandText
        {
            get
            {
                return _commandText;
            }

            set
            {
                _commandText = value;
            }
        }

        public CommandType CommandType
        {
            get
            {
                return _commandType;
            }

            set
            {
                _commandType = value;
            }
        }

        public int TimeOut
        {
            get
            {
                return _timeOut;
            }

            set
            {
                _timeOut = value;
            }
        }
        #endregion

        #region Public Methods
        public void AddParam(string name, object value, DbType type = DbType.String, ParameterDirection oParameterDirection = ParameterDirection.Input)
        {
            SqlDbParameter oSqlDbParameter = new SqlDbParameter();
            try
            {
                oSqlDbParameter.ParameterName = name;
                oSqlDbParameter.ParameterValue = CheckNull(value, type);
                oSqlDbParameter.ParameterType = type;
                oSqlDbParameter.ParameterDirection = oParameterDirection;
                _parameterCollection.Add(oSqlDbParameter);
            }
            catch (Exception)
            {
                throw;
            }
            finally
            {
                oSqlDbParameter = null;
            }
        }

        private object CheckNull(object obj, DbType type)
        {
            try
            {
                if (obj == null)
                {
                    switch (type)
                    {
                        case DbType.Date:
                        case DbType.DateTime:
                            obj = DBNull.Value;
                            break;
                        case DbType.String:
                            obj = string.Empty;
                            break;
                    }
                }
                return obj;
            }
            catch (Exception)
            {
                throw;
            }
        }
        private object CheckDateNull(object obj)
        {
            try
            {
                if (obj == null)
                {
                    obj = DBNull.Value;
                }
                return obj;
            }
            catch (Exception)
            {
                throw;
            }
        }
        #endregion
    }
}
