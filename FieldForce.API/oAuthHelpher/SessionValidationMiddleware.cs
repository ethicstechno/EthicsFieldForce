using Microsoft.AspNetCore.Authorization;
using System.IdentityModel.Tokens.Jwt;

namespace FieldForceWeb.API.oAuthHelpher
{
    public class SessionValidationMiddleware
    {
        private readonly RequestDelegate _next;

        private static readonly HashSet<string> _skipPaths = new(StringComparer.OrdinalIgnoreCase)
        {
            "/api/v1/user/login",
            "/api/v1/login",
            "/swagger",
        };

        public SessionValidationMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            var path = context.Request.Path.Value ?? "";

            if (path.StartsWith("/notificationHub", StringComparison.OrdinalIgnoreCase)
                || _skipPaths.Any(p => path.StartsWith(p, StringComparison.OrdinalIgnoreCase)))
            {
                await _next(context);
                return;
            }

            var endpoint = context.GetEndpoint();
            if (endpoint?.Metadata?.GetMetadata<IAllowAnonymous>() != null)
            {
                await _next(context);
                return;
            }

            // If endpoint does not require authorization, continue without blocking public/legacy routes
            if (endpoint?.Metadata?.GetMetadata<IAuthorizeData>() == null)
            {
                await _next(context);
                return;
            }

            var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();
            if (authHeader == null || !authHeader.StartsWith("Bearer "))
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsJsonAsync(new { code = 401, message = "SESSION_EXPIRED" });
                return;
            }

            var token = authHeader["Bearer ".Length..].Trim();
            try
            {
                var handler = new JwtSecurityTokenHandler();
                var jwt = handler.ReadJwtToken(token);
                if (jwt.ValidTo < DateTime.UtcNow)
                {
                    context.Response.StatusCode = 401;
                    await context.Response.WriteAsJsonAsync(new { code = 401, message = "SESSION_EXPIRED" });
                    return;
                }
            }
            catch
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsJsonAsync(new { code = 401, message = "SESSION_EXPIRED" });
                return;
            }

            await _next(context);
        }
    }
}
