using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Staylio.Core.Entities;
using Staylio.Infrastructure.Data;
using System;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AmenitiesController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<AmenitiesController> _logger;

    public AmenitiesController(ApplicationDbContext context, ILogger<AmenitiesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AmenityDto>>> GetAmenities()
    {
        var amenities = await _context.Amenities
            .OrderBy(a => a.DisplayOrder)
            .Select(a => new AmenityDto
            {
                Id = a.Id.ToString(),
                Name = a.Name,
                Description = a.Description,
                Icon = a.Icon,
                Category = a.Category.ToString(),
                IsActive = a.IsActive,
                DisplayOrder = a.DisplayOrder,
                CreatedAt = a.CreatedAt,
                UpdatedAt = a.UpdatedAt
            })
            .ToListAsync();

        return Ok(amenities);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AmenityDto>> GetAmenity(Guid id)
    {
        var amenity = await _context.Amenities.FindAsync(id);
        if (amenity == null)
        {
            return NotFound();
        }

        return Ok(new AmenityDto
        {
            Id = amenity.Id.ToString(),
            Name = amenity.Name,
            Description = amenity.Description,
            Icon = amenity.Icon,
            Category = amenity.Category.ToString(),
            IsActive = amenity.IsActive,
            DisplayOrder = amenity.DisplayOrder,
            CreatedAt = amenity.CreatedAt,
            UpdatedAt = amenity.UpdatedAt
        });
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<AmenityDto>> CreateAmenity([FromBody] CreateAmenityDto dto)
    {
        var amenity = new Amenity
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Description = dto.Description,
            Icon = dto.Icon,
            Category = Enum.Parse<AmenityCategory>(dto.Category),
            IsActive = dto.IsActive,
            DisplayOrder = dto.DisplayOrder,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Amenities.Add(amenity);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Amenity created: {Name}", amenity.Name);

        return CreatedAtAction(nameof(GetAmenity), new { id = amenity.Id }, new AmenityDto
        {
            Id = amenity.Id.ToString(),
            Name = amenity.Name,
            Description = amenity.Description,
            Icon = amenity.Icon,
            Category = amenity.Category.ToString(),
            IsActive = amenity.IsActive,
            DisplayOrder = amenity.DisplayOrder,
            CreatedAt = amenity.CreatedAt,
            UpdatedAt = amenity.UpdatedAt
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateAmenity(Guid id, [FromBody] UpdateAmenityDto dto)
    {
        var amenity = await _context.Amenities.FindAsync(id);
        if (amenity == null)
        {
            return NotFound();
        }

        amenity.Name = dto.Name;
        amenity.Description = dto.Description;
        amenity.Icon = dto.Icon;
        amenity.Category = Enum.Parse<AmenityCategory>(dto.Category);
        amenity.IsActive = dto.IsActive;
        amenity.DisplayOrder = dto.DisplayOrder;
        amenity.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        _logger.LogInformation("Amenity updated: {Id}", id);

        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteAmenity(Guid id)
    {
        var amenity = await _context.Amenities.FindAsync(id);
        if (amenity == null)
        {
            return NotFound();
        }

        _context.Amenities.Remove(amenity);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Amenity deleted: {Id}", id);

        return NoContent();
    }

    [HttpPost("reorder")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ReorderAmenities([FromBody] List<AmenityOrderDto> orders)
    {
        foreach (var order in orders)
        {
            var amenity = await _context.Amenities.FindAsync(Guid.Parse(order.Id));
            if (amenity != null)
            {
                amenity.DisplayOrder = order.DisplayOrder;
                amenity.UpdatedAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync();

        _logger.LogInformation("Amenities reordered");

        return NoContent();
    }
}

public class AmenityDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Icon { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateAmenityDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Icon { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class UpdateAmenityDto : CreateAmenityDto
{
}

public class AmenityOrderDto
{
    public string Id { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}