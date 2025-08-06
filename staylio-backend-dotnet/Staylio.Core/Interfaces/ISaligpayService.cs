using Staylio.Core.DTOs.Payment;

namespace Staylio.Core.Interfaces;

public interface ISaligpayService
{
    Task<string> GetValidAccessTokenAsync();
    Task<SaligpayCheckoutResponse> CreateCheckoutSessionAsync(SaligpayCheckoutRequest request);
    Task<SaligpayPaymentStatus> GetPaymentStatusAsync(string checkoutId);
    bool ValidateWebhookSignature(string payload, string signature);
    Task<bool> ProcessWebhookAsync(SaligpayWebhookPayload webhook);
}