using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Helper
{
    public class HttpClientHelper
    {
        private static readonly string baseAPIURL = Helpers.BaseAPIURL;
        private static string token = string.Empty;
        public static string Token
        {
            get { return token; }
            set { token = value; }
        }
        public static HttpResponseMessage Post<T>(string url, T contentValue, bool authorization, string accesstoken)
        {
            HttpResponseMessage response = new HttpResponseMessage();
            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri(baseAPIURL + url);
                if (authorization)
                {
                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("bearer", accesstoken);
                }
                var content = new StringContent(JsonConvert.SerializeObject(contentValue), Encoding.UTF8, "application/json");
                var result = client.PostAsync("", content);
                if (result.Result.IsSuccessStatusCode)
                {
                    response = result.Result;
                }

            }
            return response;
        }
        public static HttpResponseMessage Put<T>(string url, T stringValue, bool authorization, string accesstoken)
        {
            HttpResponseMessage response = new HttpResponseMessage();
            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri(baseAPIURL + url);
                if (authorization)
                {
                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("bearer", accesstoken);
                }
                var content = new StringContent(JsonConvert.SerializeObject(stringValue), Encoding.UTF8, "application/json");
                var result = client.PutAsync("", content);
                if (result.Result.IsSuccessStatusCode)
                {
                    response = result.Result;
                }
            }
            return response;
        }

        public static HttpResponseMessage PostLogin<T>(string url, T contentValue, bool authorization, string accesstoken)
        {
            HttpResponseMessage response = new HttpResponseMessage();
            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri(url);
                if (authorization)
                {
                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("bearer", accesstoken);
                }
                var content = new StringContent(JsonConvert.SerializeObject(contentValue), Encoding.UTF8, "application/json");
                var result = client.PostAsync("", content);
                if (result.Result.IsSuccessStatusCode)
                {
                    response = result.Result;
                }            
            }
            return response;
        }
        public static HttpResponseMessage Get(string url, bool authorization, string accesstoken)
        {
            HttpResponseMessage response = new HttpResponseMessage();
            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri(baseAPIURL + url);
                if (authorization)
                {
                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("bearer", accesstoken);
                }
                var result = client.GetAsync("");
                if (result.Result.IsSuccessStatusCode)
                {
                    response = result.Result;
                }
            }
            return response;
        }
        public static HttpResponseMessage Delete(string url, bool authorization, string accesstoken)
        {
            HttpResponseMessage response = new HttpResponseMessage();
            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri(baseAPIURL + url);
                if (authorization)
                {
                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("bearer", accesstoken);

                }
                var result = client.DeleteAsync("");
                // ExceptionLog.WriteInfoLog("ClientHelper call result  : " + JsonConvert.SerializeObject(result), "HttpClientHelper", "Delete");
                if (result != null && result.Result.IsSuccessStatusCode)
                {
                    response = result.Result;
                }
                ExceptionLog.WriteInfoLog("ClientHelper call response  : " + JsonConvert.SerializeObject(response), "HttpClientHelper", "Delete");
            }
            return response;
        }
    }
}
