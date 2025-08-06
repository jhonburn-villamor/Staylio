namespace Staylio.Core.Entities;

public class Amenity : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Icon { get; set; }
    public AmenityCategory Category { get; set; }
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public enum AmenityCategory
{
    RoomFeatures = 0,
    Bathroom = 1,
    Entertainment = 2,
    Connectivity = 3,
    FoodAndDrink = 4,
    Services = 5,
    Accessibility = 6,
    Views = 7,
    Safety = 8,
    Other = 9
}