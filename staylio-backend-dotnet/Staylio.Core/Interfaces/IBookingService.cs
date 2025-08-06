using Staylio.Core.Entities;
using Staylio.Core.Enums;

namespace Staylio.Core.Interfaces;

public interface IBookingService
{
    Task<IEnumerable<Booking>> GetAllBookingsAsync();
    Task<IEnumerable<Booking>> GetUserBookingsAsync(Guid userId);
    Task<Booking?> GetBookingByIdAsync(Guid id);
    Task<(bool Success, Booking? Booking, string Message)> CreateBookingAsync(Booking booking);
    Task<(bool Success, string Message)> UpdateBookingStatusAsync(Guid bookingId, BookingStatus status);
    Task<(bool Success, string Message)> UpdatePaymentStatusAsync(Guid bookingId, PaymentStatus status);
    Task<(bool Success, string Message)> CancelBookingAsync(Guid bookingId, string reason);
    Task<decimal> CalculateTotalPriceAsync(Guid roomId, DateTime checkIn, DateTime checkOut);
}