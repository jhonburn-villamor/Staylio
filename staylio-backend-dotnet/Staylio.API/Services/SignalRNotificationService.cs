using Microsoft.AspNetCore.SignalR;
using Staylio.API.Hubs;
using Staylio.Core.Interfaces;

namespace Staylio.API.Services;

public class SignalRNotificationService : INotificationService
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public SignalRNotificationService(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task SendBookingConfirmationAsync(Guid userId, Guid bookingId, string roomNumber)
    {
        await _hubContext.Clients.Group($"user-{userId}")
            .SendAsync("BookingConfirmed", new
            {
                bookingId,
                roomNumber,
                message = $"Your booking for room {roomNumber} has been confirmed!",
                timestamp = DateTime.UtcNow
            });
    }

    public async Task SendBookingCancellationAsync(Guid userId, Guid bookingId, string roomNumber)
    {
        await _hubContext.Clients.Group($"user-{userId}")
            .SendAsync("BookingCancelled", new
            {
                bookingId,
                roomNumber,
                message = $"Your booking for room {roomNumber} has been cancelled.",
                timestamp = DateTime.UtcNow
            });
    }

    public async Task SendPaymentConfirmationAsync(Guid userId, Guid bookingId, decimal amount)
    {
        await _hubContext.Clients.Group($"user-{userId}")
            .SendAsync("PaymentConfirmed", new
            {
                bookingId,
                amount,
                message = $"Payment of ${amount:F2} has been confirmed for your booking.",
                timestamp = DateTime.UtcNow
            });
    }

    public async Task SendRoomStatusUpdateAsync(Guid roomId, string status)
    {
        await _hubContext.Clients.All
            .SendAsync("RoomStatusUpdated", new
            {
                roomId,
                status,
                timestamp = DateTime.UtcNow
            });
    }

    public async Task NotifyAdminsAsync(string message, object? data = null)
    {
        await _hubContext.Clients.Group("admins")
            .SendAsync("AdminNotification", new
            {
                message,
                data,
                timestamp = DateTime.UtcNow
            });
    }
}