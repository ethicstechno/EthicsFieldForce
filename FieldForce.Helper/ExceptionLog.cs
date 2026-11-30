using Microsoft.Extensions.Logging;
using NLog;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Helper
{
    public class ExceptionLog
    {
        private static Logger logger = LogManager.GetLogger("Info");
        private static Logger loggerEx = LogManager.GetLogger("Exception");
        private static Logger loggerWr = LogManager.GetLogger("Warning");
        private static Logger loggerException = LogManager.GetLogger("Exception");
        public static void WriteDebbugLog(string msg, string className, string methodName)
        {
            try
            {
                if (Helpers.IsWriteLog == "1")
                {
                    loggerEx.Warn(msg + Environment.NewLine + "ClassName: " + className + Environment.NewLine + "MethodName: " + methodName);
                }
            }
            catch (Exception e)
            {
                loggerEx.Error(e);
            }
        }
        public static void WriteInfoLog(string msg, string className, string methodName)
        {
            try
            {
                if (Helpers.IsWriteLog == "1")
                {
                    logger.Info(msg + Environment.NewLine + "ClassName: " + className + Environment.NewLine + "MethodName: " + methodName);
                }
            }
            catch (Exception e)
            {
                loggerEx.Error(e);
            }
        }

        public static void WriteWarninglog(string msg, string className, string methodName)
        {
            try
            {
                if (Helpers.IsWriteLog == "1")
                {
                    loggerWr.Warn(msg + Environment.NewLine + "ClassName: " + className + Environment.NewLine + "MethodName: " + methodName);
                }
            }
            catch (Exception e)
            {
                loggerEx.Error(e);
            }
        }
        public static void WriteErrorLog(Exception exp)
        {
            try
            {
                if (Helpers.IsWriteLog == "1")
                {
                    StringBuilder frmtMessage = new StringBuilder();
                    frmtMessage.Append(exp.Message);
                    string msg = "";
                    if (exp.StackTrace != null)
                    {
                        frmtMessage.AppendLine();
                        msg = exp.StackTrace;
                        frmtMessage.Append("Exception StackTrace: " + msg);
                    }
                    if (exp.InnerException != null && exp.InnerException.Source != null)
                    {
                        msg = exp.InnerException.Source;
                        frmtMessage.AppendLine("");
                        frmtMessage.Append("Exception InnerException Source: " + msg);
                    }
                    loggerException.Error(exp, frmtMessage.ToString());
                }
            }
            catch (Exception e)
            {
                loggerException.Error(e);
            }
        }
        public static void Info(string msg)
        {
            try
            {
                if (Helpers.IsWriteLog == "1")
                {
                    logger.Info(msg);
                }
            }
            catch (Exception e)
            {
                loggerEx.Error(e);
            }
        }
    }
}
