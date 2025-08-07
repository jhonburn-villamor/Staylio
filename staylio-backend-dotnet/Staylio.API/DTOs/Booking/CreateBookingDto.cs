using System.ComponentModel.DataAnnotations;
using Staylio.Core.Enums;

namespace Staylio.API.DTOs.Booking;

public class CreateBookingDto
{
    [Required]
    public Guid RoomId { get; set; }

    [Required]
    public DateTime CheckIn { get; set; }

    [Required]
    public DateTime CheckOut { get; set; }

    [Required]
    public GuestCountDto Guests { get; set; } = new();

    [Required]
    public PaymentMethod PaymentMethod { get; set; }

    [StringLength(500)]
    public string? SpecialRequests { get; set; }
    
    // Guest information - optional, will use logged-in user if not provided
    public GuestInfoDto? GuestInfo { get; set; }
}

public class GuestInfoDto
{
    [StringLength(100)]
    public string? FirstName { get; set; }
    
    [StringLength(100)]
    public string? LastName { get; set; }
    
    [EmailAddress]
    [StringLength(256)]
    public string? Email { get; set; }
    
    [Phone]
    [StringLength(20)]
    public string? Phone { get; set; }
}