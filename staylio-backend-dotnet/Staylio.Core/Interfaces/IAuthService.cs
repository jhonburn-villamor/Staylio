using Staylio.Core.Entities;

namespace Staylio.Core.Interfaces;

public interface IAuthService
{
    Task<(bool Success, string Token, ApplicationUser? User, string Message)> LoginAsync(string email, string password);
    Task<(bool Success, string Token, ApplicationUser? User, string Message)> RegisterAsync(string name, string email, string password, string? phone);
    Task<bool> UserExistsAsync(string email);
    string GenerateJwtToken(ApplicationUser user);
}