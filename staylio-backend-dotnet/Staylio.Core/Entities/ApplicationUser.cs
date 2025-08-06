using Microsoft.AspNetCore.Identity;
using Staylio.Core.Enums;

namespace Staylio.Core.Entities;

public class ApplicationUser : IdentityUser<Guid>
{
    public string Name { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.User;
    public string? Phone { get; set; }
    public Address? Address { get; set; }
    public string? ResetPasswordToken { get; set; }
    public DateTime? ResetPasswordExpire { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}

public class Address
{
    public string? Street { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Country { get; set; }
}