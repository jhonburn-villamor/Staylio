using Staylio.Core.Enums;

namespace Staylio.Core.Entities;

public class Room : BaseEntity
{
    public string RoomNumber { get; set; } = string.Empty;
    public RoomType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public RoomCapacity Capacity { get; set; } = new();
    public List<RoomAmenity> Amenities { get; set; } = new();
    public List<RoomImage> Images { get; set; } = new();
    public int Size { get; set; }
    public BedType BedType { get; set; }
    public RoomStatus Status { get; set; } = RoomStatus.Available;
    public int Floor { get; set; }
    public DateTime LastCleaned { get; set; } = DateTime.UtcNow;
    public decimal? Rating { get; set; }
    
    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    
    public bool IsAvailable => Status == RoomStatus.Available;
}

public class RoomCapacity
{
    public int Adults { get; set; }
    public int Children { get; set; }
}

public class RoomImage
{
    public string Url { get; set; } = string.Empty;
    public string? Caption { get; set; }
}