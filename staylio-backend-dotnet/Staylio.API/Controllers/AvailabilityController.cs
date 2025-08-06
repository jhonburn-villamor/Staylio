using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Staylio.Core.Entities;
using Staylio.Infrastructure.Data;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AvailabilityController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<AvailabilityController> _logger;

    public AvailabilityController(ApplicationDbContext context, ILogger<AvailabilityController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet("blocked-periods")]
    public async Task<ActionResult<IEnumerable<BlockedPeriodDto>>> GetBlockedPeriods([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        var query = _context.BlockedPeriods.AsQueryable();

        if (startDate.HasValue)
            query = query.Where(bp => bp.EndDate >= startDate.Value);
        
        if (endDate.HasValue)
            query = query.Where(bp => bp.StartDate <= endDate.Value);

        var blockedPeriods = await query
            .Include(bp => bp.Room)
            .Select(bp => new BlockedPeriodDto
            {
                Id = bp.Id,
                RoomId = bp.RoomId,
                RoomNumber = bp.Room.RoomNumber,
                StartDate = bp.StartDate,
                EndDate = bp.EndDate,
                Reason = bp.Reason,
                CreatedBy = bp.CreatedBy,
                CreatedAt = bp.CreatedAt
            })
            .ToListAsync();

        return Ok(blockedPeriods);
    }

    [HttpPost("block")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<ActionResult<BlockedPeriodDto>> BlockRoom([FromBody] BlockRoomDto dto)
    {
        var room = await _context.Rooms.FindAsync(dto.RoomId);
        if (room == null)
        {
            return NotFound("Room not found");
        }

        // Check if period is already blocked
        var existingBlock = await _context.BlockedPeriods
            .AnyAsync(bp => bp.RoomId == dto.RoomId 
                && bp.StartDate <= dto.EndDate 
                && bp.EndDate >= dto.StartDate);

        if (existingBlock)
        {
            return BadRequest("This period overlaps with an existing block");
        }

        var blockedPeriod = new BlockedPeriod
        {
            Id = Guid.NewGuid(),
            RoomId = dto.RoomId,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            Reason = dto.Reason,
            CreatedBy = User.Identity?.Name ?? "System",
            CreatedAt = DateTime.UtcNow
        };

        _context.BlockedPeriods.Add(blockedPeriod);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Room {RoomId} blocked from {StartDate} to {EndDate}", 
            dto.RoomId, dto.StartDate, dto.EndDate);

        return Ok(new BlockedPeriodDto
        {
            Id = blockedPeriod.Id,
            RoomId = blockedPeriod.RoomId,
            RoomNumber = room.RoomNumber,
            StartDate = blockedPeriod.StartDate,
            EndDate = blockedPeriod.EndDate,
            Reason = blockedPeriod.Reason,
            CreatedBy = blockedPeriod.CreatedBy,
            CreatedAt = blockedPeriod.CreatedAt
        });
    }

    [HttpDelete("unblock/{id}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> UnblockRoom(Guid id)
    {
        var blockedPeriod = await _context.BlockedPeriods.FindAsync(id);
        if (blockedPeriod == null)
        {
            return NotFound();
        }

        _context.BlockedPeriods.Remove(blockedPeriod);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Blocked period {Id} removed", id);

        return NoContent();
    }

    [HttpGet("calendar/{year}/{month}")]
    public async Task<ActionResult<AvailabilityCalendarDto>> GetCalendarAvailability(int year, int month)
    {
        var startDate = new DateTime(year, month, 1);
        var endDate = startDate.AddMonths(1).AddDays(-1);

        // Get all rooms
        var rooms = await _context.Rooms
            .Select(r => new AvailabilityRoomDto 
            { 
                Id = r.Id, 
                RoomNumber = r.RoomNumber,
                Title = r.Title
            })
            .ToListAsync();

        // Get bookings for the month
        var bookings = await _context.Bookings
            .Where(b => b.Status != Core.Enums.BookingStatus.Cancelled 
                && b.CheckIn <= endDate 
                && b.CheckOut >= startDate)
            .Select(b => new
            {
                b.RoomId,
                b.CheckIn,
                b.CheckOut
            })
            .ToListAsync();

        // Get blocked periods for the month
        var blockedPeriods = await _context.BlockedPeriods
            .Where(bp => bp.StartDate <= endDate && bp.EndDate >= startDate)
            .ToListAsync();

        // Build availability data
        var availability = new Dictionary<string, Dictionary<int, string>>();
        
        foreach (var room in rooms)
        {
            var roomAvailability = new Dictionary<int, string>();
            
            for (int day = 1; day <= endDate.Day; day++)
            {
                var date = new DateTime(year, month, day);
                
                // Check if blocked
                var isBlocked = blockedPeriods.Any(bp => 
                    bp.RoomId == room.Id && 
                    date >= bp.StartDate && 
                    date <= bp.EndDate);
                
                if (isBlocked)
                {
                    roomAvailability[day] = "blocked";
                    continue;
                }
                
                // Check if booked
                var isBooked = bookings.Any(b => 
                    b.RoomId == room.Id && 
                    date >= b.CheckIn && 
                    date < b.CheckOut);
                
                roomAvailability[day] = isBooked ? "booked" : "available";
            }
            
            availability[room.Id.ToString()] = roomAvailability;
        }

        return Ok(new AvailabilityCalendarDto
        {
            Year = year,
            Month = month,
            Rooms = rooms,
            Availability = availability
        });
    }
}

public class BlockedPeriodDto
{
    public Guid Id { get; set; }
    public Guid RoomId { get; set; }
    public string RoomNumber { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class BlockRoomDto
{
    public Guid RoomId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class AvailabilityRoomDto
{
    public Guid Id { get; set; }
    public string RoomNumber { get; set; } = string.Empty;
    public string? Title { get; set; }
}

public class AvailabilityCalendarDto
{
    public int Year { get; set; }
    public int Month { get; set; }
    public List<AvailabilityRoomDto> Rooms { get; set; } = new();
    public Dictionary<string, Dictionary<int, string>> Availability { get; set; } = new();
}