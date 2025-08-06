using System.ComponentModel.DataAnnotations;
using Staylio.Core.Enums;

namespace Staylio.API.DTOs.Room;

public class CreateRoomDto
{
    [Required]
    [StringLength(20)]
    public string RoomNumber { get; set; } = string.Empty;

    [Required]
    public RoomType Type { get; set; }

    [Required]
    [StringLength(100)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [Range(0, double.MaxValue)]
    public decimal Price { get; set; }

    [Required]
    public RoomCapacityDto Capacity { get; set; } = new();

    public List<RoomAmenity> Amenities { get; set; } = new();

    public List<RoomImageDto> Images { get; set; } = new();

    [Required]
    [Range(10, int.MaxValue)]
    public int Size { get; set; }

    [Required]
    public BedType BedType { get; set; }

    [Required]
    [Range(1, int.MaxValue)]
    public int Floor { get; set; }
}