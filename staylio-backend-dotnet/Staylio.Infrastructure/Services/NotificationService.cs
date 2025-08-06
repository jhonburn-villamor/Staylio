using Staylio.Core.Interfaces;

namespace Staylio.Infrastructure.Services;

public class NotificationService : INotificationService
{
    // This is a placeholder implementation
    // The actual SignalR implementation should be done in the API layer
    
    public NotificationService()
    {
    }

    public async Task SendBookingConfirmationAsync(Guid userId, Guid bookingId, string roomNumber)
    {
        // Placeholder implementation
        await Task.CompletedTask;
    }

    public async Task SendBookingCancellationAsync(Guid userId, Guid bookingId, string roomNumber)
    {
        // Placeholder implementation
        await Task.CompletedTask;
    }

    public async Task SendPaymentConfirmationAsync(Guid userId, Guid bookingId, decimal amount)
    {
        // Placeholder implementation
        await Task.CompletedTask;
    }

    public async Task SendRoomStatusUpdateAsync(Guid roomId, string status)
    {
        // Placeholder implementation
        await Task.CompletedTask;
    }

    public async Task NotifyAdminsAsync(string message, object? data = null)
    {
        // Placeholder implementation
        await Task.CompletedTask;
    }
}