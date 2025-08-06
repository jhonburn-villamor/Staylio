using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Staylio.Infrastructure.Data;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestBookingController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TestBookingController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("count")]
    public async Task<IActionResult> GetBookingCount()
    {
        var count = await _context.Bookings.CountAsync();
        var bookings = await _context.Bookings
            .Include(b => b.Room)
            .Include(b => b.User)
            .Select(b => new 
            {
                b.Id,
                b.UserId,
                UserEmail = b.User.Email,
                b.RoomId,
                RoomNumber = b.Room.RoomNumber,
                b.CheckIn,
                b.CheckOut,
                b.Status,
                b.TotalPrice,
                b.CreatedAt
            })
            .ToListAsync();
            
        return Ok(new { count, bookings });
    }

    [HttpDelete("clear-all")]
    public async Task<IActionResult> ClearAllBookings()
    {
        try
        {
            // Get all bookings
            var bookings = await _context.Bookings.ToListAsync();
            var count = bookings.Count;
            
            // Remove all bookings
            _context.Bookings.RemoveRange(bookings);
            await _context.SaveChangesAsync();
            
            return Ok(new { 
                message = "All bookings have been cleared successfully",
                deletedCount = count
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { 
                message = "Error clearing bookings", 
                error = ex.Message 
            });
        }
    }
}