namespace Staylio.API.DTOs.Booking;

public class BookingDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid RoomId { get; set; }
    public DateTime CheckIn { get; set; }
    public DateTime CheckOut { get; set; }
    public GuestCountDto Guests { get; set; } = new();
    public decimal TotalPrice { get; set; }
    public string Status { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string? SpecialRequests { get; set; }
    public int Nights { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Populated from navigation properties
    public UserBasicDto? User { get; set; }
    public RoomBasicDto? Room { get; set; }
}

public class GuestCountDto
{
    public int Adults { get; set; }
    public int Children { get; set; }
}

public class UserBasicDto
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
}

public class RoomBasicDto
{
    public string RoomNumber { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public decimal Price { get; set; }
}