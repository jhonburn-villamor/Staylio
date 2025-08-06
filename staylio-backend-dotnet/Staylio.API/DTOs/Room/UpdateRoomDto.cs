using System.ComponentModel.DataAnnotations;
using Staylio.Core.Enums;

namespace Staylio.API.DTOs.Room;

public class UpdateRoomDto
{
    [StringLength(100)]
    public string? Title { get; set; }

    [StringLength(500)]
    public string? Description { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? Price { get; set; }

    public RoomCapacityDto? Capacity { get; set; }

    public List<RoomAmenity>? Amenities { get; set; }

    public List<RoomImageDto>? Images { get; set; }

    public RoomStatus? Status { get; set; }

    [Range(1, 5)]
    public decimal? Rating { get; set; }
}