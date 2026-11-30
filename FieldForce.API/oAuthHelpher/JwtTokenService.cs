using FieldForceWeb.Helper;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace FieldForceWeb.API.oAuthHelpher
{
    public class JwtTokenService
    {
        private readonly string? _secretKey;
        private readonly string? _issuer;
        private readonly string? _audience;
        private readonly int _accessTokenMinutes;
        private readonly int _idleTimeoutMinutes;
        private readonly int _warningCountdownSeconds;

        public JwtTokenService(IConfiguration config)
        {
            _secretKey = config["Jwt:Key"];
            _issuer = config["Jwt:Issuer"];
            _audience = config["Jwt:Audience"];
            _accessTokenMinutes = int.Parse(config["Jwt:AccessTokenMinutes"] ?? "60");
            _idleTimeoutMinutes = int.Parse(config["Jwt:IdleTimeoutMinutes"] ?? "60");
            _warningCountdownSeconds = int.Parse(config["Jwt:WarningCountdownSeconds"] ?? "120");
        }

        public (string accessToken, string jti) GenerateAccessToken(decimal userId, string userName)
        {
            var jti = Guid.NewGuid().ToString();
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                _secretKey ?? throw new InvalidOperationException("JWT Key is not configured")));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, jti),
                new Claim(SessionValue.UserID.ToString(), userId.ToString()),
                new Claim(SessionValue.connectionString.ToString(), Helpers.ConnectionString ?? string.Empty),
                new Claim("userName", userName),
                new Claim("idleTimeoutMinutes", _idleTimeoutMinutes.ToString()),
                new Claim("warningCountdownSeconds", _warningCountdownSeconds.ToString()),
            };

            var token = new JwtSecurityToken(
                issuer: _issuer,
                audience: _audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(_accessTokenMinutes),
                signingCredentials: creds
            );

            return (new JwtSecurityTokenHandler().WriteToken(token), jti);
        }
    }
}
