using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Staylio.Core.Entities;
using Staylio.Infrastructure.Data;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OptionalBedsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<OptionalBedsController> _logger;

    public OptionalBedsController(ApplicationDbContext context, ILogger<OptionalBedsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OptionalBedDto>>> GetOptionalBeds()
    {
        var beds = await _context.OptionalBeds
            .Select(b => new OptionalBedDto
            {
                Id = b.Id,
                Name = b.Name,
                Description = b.Description,
                Type = b.Type,
                Price = b.Price,
                MaxQuantity = b.MaxQuantity,
                IsActive = b.IsActive,
                SuitableForRoomTypes = b.SuitableForRoomTypes
            })
            .ToListAsync();

        return Ok(beds);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<OptionalBedDto>> GetOptionalBed(Guid id)
    {
        var bed = await _context.OptionalBeds.FindAsync(id);
        if (bed == null)
        {
            return NotFound();
        }

        return Ok(new OptionalBedDto
        {
            Id = bed.Id,
            Name = bed.Name,
            Description = bed.Description,
            Type = bed.Type,
            Price = bed.Price,
            MaxQuantity = bed.MaxQuantity,
            IsActive = bed.IsActive,
            SuitableForRoomTypes = bed.SuitableForRoomTypes
        });
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<ActionResult<OptionalBedDto>> CreateOptionalBed([FromBody] CreateOptionalBedDto dto)
    {
        var bed = new OptionalBed
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Description = dto.Description,
            Type = dto.Type,
            Price = dto.Price,
            MaxQuantity = dto.MaxQuantity,
            IsActive = dto.IsActive,
            SuitableForRoomTypes = dto.SuitableForRoomTypes,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.OptionalBeds.Add(bed);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Optional bed created: {Name}", bed.Name);

        return CreatedAtAction(nameof(GetOptionalBed), new { id = bed.Id }, new OptionalBedDto
        {
            Id = bed.Id,
            Name = bed.Name,
            Description = bed.Description,
            Type = bed.Type,
            Price = bed.Price,
            MaxQuantity = bed.MaxQuantity,
            IsActive = bed.IsActive,
            SuitableForRoomTypes = bed.SuitableForRoomTypes
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> UpdateOptionalBed(Guid id, [FromBody] UpdateOptionalBedDto dto)
    {
        var bed = await _context.OptionalBeds.FindAsync(id);
        if (bed == null)
        {
            return NotFound();
        }

        bed.Name = dto.Name;
        bed.Description = dto.Description;
        bed.Type = dto.Type;
        bed.Price = dto.Price;
        bed.MaxQuantity = dto.MaxQuantity;
        bed.IsActive = dto.IsActive;
        bed.SuitableForRoomTypes = dto.SuitableForRoomTypes;
        bed.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        _logger.LogInformation("Optional bed updated: {Id}", id);

        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteOptionalBed(Guid id)
    {
        var bed = await _context.OptionalBeds.FindAsync(id);
        if (bed == null)
        {
            return NotFound();
        }

        _context.OptionalBeds.Remove(bed);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Optional bed deleted: {Id}", id);

        return NoContent();
    }

    [HttpGet("room-types")]
    public ActionResult<IEnumerable<RoomTypeDto>> GetRoomTypes()
    {
        var roomTypes = new List<RoomTypeDto>
        {
            new RoomTypeDto { Id = 0, Name = "Standard" },
            new RoomTypeDto { Id = 1, Name = "Deluxe" },
            new RoomTypeDto { Id = 2, Name = "Suite" },
            new RoomTypeDto { Id = 3, Name = "Executive" },
            new RoomTypeDto { Id = 4, Name = "Presidential" }
        };

        return Ok(roomTypes);
    }
}

public class OptionalBedDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // Single, Double, Crib, etc.
    public decimal Price { get; set; }
    public int MaxQuantity { get; set; }
    public bool IsActive { get; set; }
    public List<int> SuitableForRoomTypes { get; set; } = new();
}

public class CreateOptionalBedDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int MaxQuantity { get; set; }
    public bool IsActive { get; set; } = true;
    public List<int> SuitableForRoomTypes { get; set; } = new();
}

public class UpdateOptionalBedDto : CreateOptionalBedDto
{
}

public class RoomTypeDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}