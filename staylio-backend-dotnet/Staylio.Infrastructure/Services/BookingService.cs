using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Staylio.Core.Entities;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;
using Staylio.Infrastructure.Data;

namespace Staylio.Infrastructure.Services;

public class BookingService : IBookingService
{
    private readonly ApplicationDbContext _context;
    private readonly IRoomService _roomService;
    private readonly INotificationService _notificationService;
    private readonly ILogger<BookingService> _logger;

    public BookingService(ApplicationDbContext context, IRoomService roomService, INotificationService notificationService, ILogger<BookingService> logger)
    {
        _context = context;
        _roomService = roomService;
        _notificationService = notificationService;
        _logger = logger;
    }

    public async Task<IEnumerable<Booking>> GetAllBookingsAsync()
    {
        return await _context.Bookings
            .Include(b => b.User)
            .Include(b => b.Room)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<IEnumerable<Booking>> GetUserBookingsAsync(Guid userId)
    {
        return await _context.Bookings
            .Include(b => b.Room)
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Booking?> GetBookingByIdAsync(Guid id)
    {
        return await _context.Bookings
            .Include(b => b.User)
            .Include(b => b.Room)
            .AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == id);
    }

    public async Task<(bool Success, Booking? Booking, string Message)> CreateBookingAsync(Booking booking)
    {
        // Validate dates
        if (booking.CheckIn < DateTime.UtcNow.Date)
        {
            return (false, null, "Check-in date must be in the future");
        }

        if (booking.CheckOut <= booking.CheckIn)
        {
            return (false, null, "Check-out date must be after check-in date");
        }

        // Check room availability
        var isAvailable = await _roomService.IsRoomAvailableAsync(booking.RoomId, booking.CheckIn, booking.CheckOut);
        if (!isAvailable)
        {
            return (false, null, "Room is not available for the selected dates");
        }

        // Check room capacity
        var room = await _roomService.GetRoomByIdAsync(booking.RoomId);
        if (room == null)
        {
            return (false, null, "Room not found");
        }

        if (booking.Guests.Adults > room.Capacity.Adults ||
            booking.Guests.Children > room.Capacity.Children)
        {
            return (false, null, "Number of guests exceeds room capacity");
        }

        // Calculate total price
        booking.TotalPrice = await CalculateTotalPriceAsync(booking.RoomId, booking.CheckIn, booking.CheckOut);

        // Set default values
        booking.Id = Guid.NewGuid();
        booking.Status = BookingStatus.Pending;
        booking.PaymentStatus = PaymentStatus.Pending;
        booking.CreatedAt = DateTime.UtcNow;
        booking.UpdatedAt = DateTime.UtcNow;

        _context.Bookings.Add(booking);
        await _context.SaveChangesAsync();

        // Reload with navigation properties
        booking = await GetBookingByIdAsync(booking.Id);

        // Send notification
        try
        {
            await _notificationService.SendBookingConfirmationAsync(booking.UserId, booking.Id, booking.Room?.RoomNumber ?? "");
            await _notificationService.NotifyAdminsAsync($"New booking created for room {booking.Room?.RoomNumber}", booking);
        }
        catch (Exception ex)
        {
            // Log but don't fail the booking if notification fails
            _logger.LogError(ex, "Failed to send booking notification");
        }

        return (true, booking, "Booking created successfully");
    }

    public async Task<(bool Success, string Message)> UpdateBookingStatusAsync(Guid bookingId, BookingStatus status)
    {
        var booking = await _context.Bookings.FindAsync(bookingId);
        if (booking == null)
        {
            return (false, "Booking not found");
        }

        booking.Status = status;
        booking.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, "Booking status updated successfully");
    }

    public async Task<(bool Success, string Message)> UpdatePaymentStatusAsync(Guid bookingId, PaymentStatus status)
    {
        var booking = await _context.Bookings.FindAsync(bookingId);
        if (booking == null)
        {
            return (false, "Booking not found");
        }

        booking.PaymentStatus = status;
        booking.UpdatedAt = DateTime.UtcNow;

        // Automatically confirm booking when payment is successful
        if (status == PaymentStatus.Paid && booking.Status == BookingStatus.Pending)
        {
            booking.Status = BookingStatus.Confirmed;
        }

        await _context.SaveChangesAsync();

        // Send notification if payment confirmed
        if (status == PaymentStatus.Paid)
        {
            await _notificationService.SendPaymentConfirmationAsync(booking.UserId, booking.Id, booking.TotalPrice);
        }

        return (true, "Payment status updated successfully");
    }

    public async Task<(bool Success, string Message)> CancelBookingAsync(Guid bookingId, string reason)
    {
        var booking = await _context.Bookings.FindAsync(bookingId);
        if (booking == null)
        {
            return (false, "Booking not found");
        }

        if (booking.Status == BookingStatus.Cancelled)
        {
            return (false, "Booking is already cancelled");
        }

        if (booking.Status == BookingStatus.CheckedIn || booking.Status == BookingStatus.CheckedOut)
        {
            return (false, "Cannot cancel a booking that has already been checked in or out");
        }

        booking.Status = BookingStatus.Cancelled;
        booking.CancellationReason = reason;
        booking.CancelledAt = DateTime.UtcNow;
        booking.UpdatedAt = DateTime.UtcNow;

        // Process refund if payment was made
        if (booking.PaymentStatus == PaymentStatus.Paid)
        {
            booking.PaymentStatus = PaymentStatus.Refunded;
        }

        await _context.SaveChangesAsync();

        // Send cancellation notification
        var room = await _roomService.GetRoomByIdAsync(booking.RoomId);
        await _notificationService.SendBookingCancellationAsync(booking.UserId, booking.Id, room?.RoomNumber ?? "");

        return (true, "Booking cancelled successfully");
    }

    public async Task<decimal> CalculateTotalPriceAsync(Guid roomId, DateTime checkIn, DateTime checkOut)
    {
        var room = await _roomService.GetRoomByIdAsync(roomId);
        if (room == null)
        {
            throw new InvalidOperationException("Room not found");
        }

        var nights = (checkOut.Date - checkIn.Date).Days;
        var subtotal = room.Price * nights;
        var taxRate = 0.12m; // 12% tax
        var taxAmount = subtotal * taxRate;
        return subtotal + taxAmount;
    }
}