using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Staylio.API.DTOs.Booking;
using Staylio.Core.Entities;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;
using System.Security.Claims;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;
    private readonly IMapper _mapper;
    private readonly ILogger<BookingsController> _logger;
    private readonly UserManager<ApplicationUser> _userManager;

    public BookingsController(
        IBookingService bookingService,
        IMapper mapper,
        ILogger<BookingsController> logger,
        UserManager<ApplicationUser> userManager)
    {
        _bookingService = bookingService;
        _mapper = mapper;
        _logger = logger;
        _userManager = userManager;
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<BookingDto>>> GetAllBookings()
    {
        try
        {
            var bookings = await _bookingService.GetAllBookingsAsync();
            var bookingDtos = _mapper.Map<IEnumerable<BookingDto>>(bookings);
            return Ok(bookingDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while fetching bookings");
            return StatusCode(500, new { message = "An error occurred while fetching bookings" });
        }
    }

    [HttpGet("my-bookings")]
    public async Task<ActionResult<IEnumerable<BookingDto>>> GetMyBookings()
    {
        try
        {
            var userId = GetUserId();
            if (userId == null)
            {
                return Unauthorized();
            }

            var bookings = await _bookingService.GetUserBookingsAsync(userId.Value);
            var bookingDtos = _mapper.Map<IEnumerable<BookingDto>>(bookings);
            return Ok(bookingDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while fetching user bookings");
            return StatusCode(500, new { message = "An error occurred while fetching your bookings" });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BookingDto>> GetBooking(Guid id)
    {
        try
        {
            var booking = await _bookingService.GetBookingByIdAsync(id);
            if (booking == null)
            {
                return NotFound(new { message = "Booking not found" });
            }

            var userId = GetUserId();
            var userRole = GetUserRole();

            // Users can only view their own bookings unless they're admin
            if (userRole != "Admin" && booking.UserId != userId)
            {
                return Forbid();
            }

            var bookingDto = _mapper.Map<BookingDto>(booking);
            return Ok(bookingDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while fetching booking {BookingId}", id);
            return StatusCode(500, new { message = "An error occurred while fetching the booking" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<BookingDto>> CreateBooking([FromBody] CreateBookingDto createBookingDto)
    {
        try
        {
            var userId = GetUserId();
            if (userId == null)
            {
                return Unauthorized();
            }

            var booking = _mapper.Map<Booking>(createBookingDto);
            booking.UserId = userId.Value;

            var result = await _bookingService.CreateBookingAsync(booking);
            if (!result.Success)
            {
                return BadRequest(new { message = result.Message });
            }

            var bookingDto = _mapper.Map<BookingDto>(result.Booking);
            _logger.LogInformation("New booking created: {BookingId} by user {UserId}", bookingDto.Id, userId);

            return CreatedAtAction(nameof(GetBooking), new { id = bookingDto.Id }, bookingDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while creating booking");
            return StatusCode(500, new { message = "An error occurred while creating the booking" });
        }
    }

    [HttpPatch("{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateBookingStatus(Guid id, [FromBody] BookingStatus status)
    {
        try
        {
            var result = await _bookingService.UpdateBookingStatusAsync(id, status);
            if (!result.Success)
            {
                return NotFound(new { message = result.Message });
            }

            _logger.LogInformation("Booking status updated: {BookingId} to {Status}", id, status);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while updating booking status {BookingId}", id);
            return StatusCode(500, new { message = "An error occurred while updating booking status" });
        }
    }

    [HttpPatch("{id}/payment-status")]
    public async Task<ActionResult> UpdatePaymentStatus(Guid id, [FromBody] PaymentStatus status)
    {
        try
        {
            var booking = await _bookingService.GetBookingByIdAsync(id);
            if (booking == null)
            {
                return NotFound(new { message = "Booking not found" });
            }

            var userId = GetUserId();
            var userRole = GetUserRole();

            // Users can update payment status for their own bookings, or admins can update any
            if (userRole != "Admin" && booking.UserId != userId)
            {
                return Forbid();
            }

            var result = await _bookingService.UpdatePaymentStatusAsync(id, status);
            if (!result.Success)
            {
                return BadRequest(new { message = result.Message });
            }

            _logger.LogInformation("Payment status updated: {BookingId} to {Status}", id, status);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while updating payment status {BookingId}", id);
            return StatusCode(500, new { message = "An error occurred while updating payment status" });
        }
    }

    [HttpPost("{id}/cancel")]
    public async Task<ActionResult> CancelBooking(Guid id, [FromBody] string reason)
    {
        try
        {
            var booking = await _bookingService.GetBookingByIdAsync(id);
            if (booking == null)
            {
                return NotFound(new { message = "Booking not found" });
            }

            var userId = GetUserId();
            var userRole = GetUserRole();

            // Users can cancel their own bookings, or admins can cancel any
            if (userRole != "Admin" && booking.UserId != userId)
            {
                return Forbid();
            }

            var result = await _bookingService.CancelBookingAsync(id, reason);
            if (!result.Success)
            {
                return BadRequest(new { message = result.Message });
            }

            _logger.LogInformation("Booking cancelled: {BookingId} by user {UserId}", id, userId);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while cancelling booking {BookingId}", id);
            return StatusCode(500, new { message = "An error occurred while cancelling the booking" });
        }
    }

    [HttpGet("calculate-price")]
    public async Task<ActionResult<decimal>> CalculatePrice(
        [FromQuery] Guid roomId,
        [FromQuery] DateTime checkIn,
        [FromQuery] DateTime checkOut)
    {
        try
        {
            if (checkIn >= checkOut)
            {
                return BadRequest(new { message = "Check-out date must be after check-in date" });
            }

            var totalPrice = await _bookingService.CalculateTotalPriceAsync(roomId, checkIn, checkOut);
            return Ok(new { totalPrice });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while calculating price");
            return StatusCode(500, new { message = "An error occurred while calculating the price" });
        }
    }

    private Guid? GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(userIdClaim, out var userId) ? userId : null;
    }

    private string? GetUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value;
    }
}