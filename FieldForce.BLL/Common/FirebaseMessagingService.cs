using FirebaseAdmin.Messaging;
using FirebaseAdmin;
using Google.Apis.Auth.OAuth2;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;
using FieldForceWeb.Helper;

namespace FieldForceWeb.BLL.Common
{
    public class FirebaseMessagingService
    {
        private static bool _initialized = false;
        public FirebaseMessagingService(IHostingEnvironment env)
        {
            if (!_initialized)
            {
                var credentialPath = Path.Combine(env.ContentRootPath, "wwwroot/firebase/google-firebase.json");
                try
                {
                    FirebaseApp.Create(new AppOptions
                    {
                        Credential = GoogleCredential.FromFile(credentialPath)
                    });

                    _initialized = true;
                }
                catch (Exception ex)
                {
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
        }

        public async Task<string> SendNotificationAsync(string token, string title, string body)
        {
            var message = new Message
            {
                Token = token,
                Notification = new Notification
                {
                    Title = title,
                    Body = body
                }
            };

            return await FirebaseMessaging.DefaultInstance.SendAsync(message);
        }
    }
}
