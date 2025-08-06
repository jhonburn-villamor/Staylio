using Staylio.Core.Enums;

namespace Staylio.API.DTOs.Room;

public class RoomDto
{
    public Guid Id { get; set; }
    public string RoomNumber { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public RoomCapacityDto Capacity { get; set; } = new();
    public List<string> Amenities { get; set; } = new();
    public List<RoomImageDto> Images { get; set; } = new();
    public int Size { get; set; }
    public string BedType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int Floor { get; set; }
    public DateTime LastCleaned { get; set; }
    public decimal? Rating { get; set; }
    public bool IsAvailable { get; set; }
}

public class RoomCapacityDto
{
    public int Adults { get; set; }
    public int Children { get; set; }
}

public class RoomImageDto
{
    public string Url { get; set; } = string.Empty;
    public string? Caption { get; set; }
}