namespace Staylio.Core.Interfaces;

public interface INotificationService
{
    Task SendBookingConfirmationAsync(Guid userId, Guid bookingId, string roomNumber);
    Task SendBookingCancellationAsync(Guid userId, Guid bookingId, string roomNumber);
    Task SendPaymentConfirmationAsync(Guid userId, Guid bookingId, decimal amount);
    Task SendRoomStatusUpdateAsync(Guid roomId, string status);
    Task NotifyAdminsAsync(string message, object? data = null);
}