using Microsoft.AspNetCore.SignalR;
using System.Collections.Concurrent;

namespace FieldForceWeb.API.Hubs
{
    public class NotificationHub : Hub
    {
        private static readonly ConcurrentDictionary<string, string> UserConnections = new();

        public override Task OnConnectedAsync()
        {
            var httpContext = Context.GetHttpContext();
            var userId = httpContext?.Request.Query["userId"].ToString();
            if (!string.IsNullOrEmpty(userId))
            {
                UserConnections[Context.ConnectionId] = userId;
            }
            return base.OnConnectedAsync();
        }

        public override Task OnDisconnectedAsync(Exception? exception)
        {
            UserConnections.TryRemove(Context.ConnectionId, out _);
            return base.OnDisconnectedAsync(exception);
        }

        public static IEnumerable<string> GetConnectionsForUser(string userId)
        {
            return UserConnections.Where(x => x.Value == userId).Select(x => x.Key);
        }
    }
}
