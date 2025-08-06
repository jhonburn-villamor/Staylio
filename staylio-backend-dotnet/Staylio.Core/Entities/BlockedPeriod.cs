namespace Staylio.Core.Entities;

public class BlockedPeriod
{
    public Guid Id { get; set; }
    public Guid RoomId { get; set; }
    public virtual Room Room { get; set; } = null!;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}