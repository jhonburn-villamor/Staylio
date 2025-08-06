namespace Staylio.Core.Entities;

public class OptionalBed : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // Single, Double, Crib, Rollaway, etc.
    public decimal Price { get; set; }
    public int MaxQuantity { get; set; }
    public bool IsActive { get; set; }
    public List<int> SuitableForRoomTypes { get; set; } = new();
}