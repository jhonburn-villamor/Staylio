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
}