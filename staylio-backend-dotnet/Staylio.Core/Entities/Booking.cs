using Staylio.Core.Enums;

namespace Staylio.Core.Entities;

public class Booking : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid RoomId { get; set; }
    public DateTime CheckIn { get; set; }
    public DateTime CheckOut { get; set; }
    public GuestCount Guests { get; set; } = new();
    public decimal TotalPrice { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.Pending;
    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;
    public PaymentMethod PaymentMethod { get; set; }
    public string? SpecialRequests { get; set; }
    public string? CancellationReason { get; set; }
    public DateTime? CancelledAt { get; set; }
    
    public virtual ApplicationUser User { get; set; } = null!;
    public virtual Room Room { get; set; } = null!;
    
    public int Nights => (CheckOut.Date - CheckIn.Date).Days;
}

public class GuestCount
{
    public int Adults { get; set; }
    public int Children { get; set; }
}