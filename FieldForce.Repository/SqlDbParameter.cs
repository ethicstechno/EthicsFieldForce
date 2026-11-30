using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository
{
    public class SqlDbParameter
    {
        #region Private Properties
        private string _parameterName;
        private object _parameterValue;
        private DbType _parameterType;
        private ParameterDirection _parameterDirection;
        #endregion

        #region Constructor
        public SqlDbParameter()
        {

        }
        #endregion

        #region Public Properties
        public string ParameterName
        {
            get
            {
                return _parameterName;
            }

            set
            {
                _parameterName = value;
            }
        }

        public object ParameterValue
        {
            get
            {
                return _parameterValue;
            }

            set
            {
                _parameterValue = value;
            }
        }

        public DbType ParameterType
        {
            get
            {
                return _parameterType;
            }

            set
            {
                _parameterType = value;
            }
        }

        public ParameterDirection ParameterDirection
        {
            get
            {
                return _parameterDirection;
            }

            set
            {
                _parameterDirection = value;
            }
        }


        #endregion
    }
}
