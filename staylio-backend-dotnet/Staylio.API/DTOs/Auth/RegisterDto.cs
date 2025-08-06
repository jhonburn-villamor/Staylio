using System.ComponentModel.DataAnnotations;

namespace Staylio.API.DTOs.Auth;

public class RegisterDto
{
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;

    [Phone]
    public string? Phone { get; set; }
}