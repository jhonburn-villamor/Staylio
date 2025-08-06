using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Staylio.Infrastructure.Data;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DebugController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DebugController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("room-images")]
    public async Task<IActionResult> GetRoomImages()
    {
        var rooms = await _context.Rooms
            .Select(r => new 
            {
                r.Id,
                r.Title,
                r.RoomNumber,
                Images = r.Images.Select(i => new { i.Url, i.Caption })
            })
            .ToListAsync();

        return Ok(rooms);
    }

    [HttpGet("clear-rooms")]
    public async Task<IActionResult> ClearRooms()
    {
        _context.Rooms.RemoveRange(_context.Rooms);
        await _context.SaveChangesAsync();
        return Ok("All rooms cleared");
    }
}