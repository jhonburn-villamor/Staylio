using System.Text.Json.Serialization;

namespace Staylio.Core.DTOs.Payment;

// Authentication DTOs
public class SaligpayAuthRequest
{
    [JsonPropertyName("clientId")]
    public string ClientId { get; set; } = string.Empty;
    
    [JsonPropertyName("clientSecret")]
    public string ClientSecret { get; set; } = string.Empty;
}

public class SaligpayAuthResponse
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }
    
    [JsonPropertyName("message")]
    public string Message { get; set; } = string.Empty;
    
    [JsonPropertyName("data")]
    public SaligpayAuthData Data { get; set; } = new();
}

public class SaligpayAuthData
{
    [JsonPropertyName("access_token")]
    public string AccessToken { get; set; } = string.Empty;
    
    [JsonPropertyName("refresh_token")]
    public string RefreshToken { get; set; } = string.Empty;
    
    [JsonPropertyName("expires_in")]
    public int ExpiresIn { get; set; }
    
    [JsonPropertyName("token_type")]
    public string TokenType { get; set; } = "Bearer";
}

// Checkout Session DTOs
public class SaligpayCheckoutRequest
{
    [JsonPropertyName("externalId")]
    public string ExternalId { get; set; } = string.Empty;
    
    [JsonPropertyName("amount")]
    public int Amount { get; set; } // Amount in minor units (cents)
    
    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;
    
    [JsonPropertyName("webhookUrl")]
    public string WebhookUrl { get; set; } = string.Empty;
    
    [JsonPropertyName("returnUrl")]
    public string ReturnUrl { get; set; } = string.Empty;
    
    [JsonPropertyName("isThirdParty")]
    public bool IsThirdParty { get; set; } = true;
    
    [JsonPropertyName("contact")]
    public SaligpayContact Contact { get; set; } = new();
    
    [JsonPropertyName("metadata")]
    public Dictionary<string, string> Metadata { get; set; } = new();
}

public class SaligpayContact
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;
    
    [JsonPropertyName("email")]
    public string Email { get; set; } = string.Empty;
    
    [JsonPropertyName("contact")]
    public string Contact { get; set; } = string.Empty;
}

public class SaligpayCheckoutResponse
{
    [JsonPropertyName("sessionId")]
    public string SessionId { get; set; } = string.Empty;
    
    [JsonPropertyName("sessionToken")]
    public string SessionToken { get; set; } = string.Empty;
    
    [JsonPropertyName("checkoutUrl")]
    public string CheckoutUrl { get; set; } = string.Empty;
    
    [JsonPropertyName("amount")]
    public int Amount { get; set; }
    
    [JsonPropertyName("fees")]
    public decimal Fees { get; set; }
    
    [JsonPropertyName("status")]
    public string Status { get; set; } = string.Empty;
    
    [JsonPropertyName("expiresAt")]
    public DateTime ExpiresAt { get; set; }
    
    // Alternative field names that Saligpay might use
    [JsonPropertyName("checkoutId")]
    public string? ActualCheckoutId { get; set; }
    
    [JsonPropertyName("paymentUrl")]
    public string? PaymentUrl { get; set; }
    
    // For backward compatibility
    [JsonIgnore]
    public string CheckoutId => ActualCheckoutId ?? SessionId;
}

// Payment Status DTOs
public class SaligpayPaymentStatus
{
    [JsonPropertyName("payment_id")]
    public string PaymentId { get; set; } = string.Empty;
    
    [JsonPropertyName("paymentId")]
    public string? PaymentIdCamelCase { get; set; }
    
    [JsonPropertyName("checkout_id")]
    public string CheckoutId { get; set; } = string.Empty;
    
    [JsonPropertyName("checkoutId")]
    public string? CheckoutIdCamelCase { get; set; }
    
    [JsonPropertyName("reference_number")]
    public string ReferenceNumber { get; set; } = string.Empty;
    
    [JsonPropertyName("referenceNumber")]
    public string? ReferenceNumberCamelCase { get; set; }
    
    [JsonPropertyName("amount")]
    public decimal Amount { get; set; }
    
    [JsonPropertyName("currency")]
    public string Currency { get; set; } = string.Empty;
    
    [JsonPropertyName("status")]
    public string Status { get; set; } = string.Empty;
    
    [JsonPropertyName("payment_method")]
    public string PaymentMethod { get; set; } = string.Empty;
    
    [JsonPropertyName("paymentMethod")]
    public string? PaymentMethodCamelCase { get; set; }
    
    [JsonPropertyName("paid_at")]
    public DateTime? PaidAt { get; set; }
    
    [JsonPropertyName("paidAt")]
    public DateTime? PaidAtCamelCase { get; set; }
    
    [JsonPropertyName("metadata")]
    public Dictionary<string, string> Metadata { get; set; } = new();
    
    // Helper method to normalize the object
    public void Normalize()
    {
        PaymentId = !string.IsNullOrEmpty(PaymentId) ? PaymentId : PaymentIdCamelCase ?? string.Empty;
        CheckoutId = !string.IsNullOrEmpty(CheckoutId) ? CheckoutId : CheckoutIdCamelCase ?? string.Empty;
        ReferenceNumber = !string.IsNullOrEmpty(ReferenceNumber) ? ReferenceNumber : ReferenceNumberCamelCase ?? string.Empty;
        PaymentMethod = !string.IsNullOrEmpty(PaymentMethod) ? PaymentMethod : PaymentMethodCamelCase ?? string.Empty;
        PaidAt = PaidAt ?? PaidAtCamelCase;
    }
}

// Webhook DTOs
public class SaligpayWebhookPayload
{
    [JsonPropertyName("event")]
    public string Event { get; set; } = string.Empty;
    
    [JsonPropertyName("data")]
    public SaligpayPaymentStatus Data { get; set; } = new();
    
    [JsonPropertyName("signature")]
    public string Signature { get; set; } = string.Empty;
    
    [JsonPropertyName("timestamp")]
    public DateTime Timestamp { get; set; }
}