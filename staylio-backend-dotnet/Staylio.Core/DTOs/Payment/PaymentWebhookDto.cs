using System.Text.Json.Serialization;

namespace Staylio.Core.DTOs.Payment;

public class PaymentWebhookDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;
    
    [JsonPropertyName("externalId")]
    public string ExternalId { get; set; } = string.Empty;
    
    [JsonPropertyName("amount")]
    public int Amount { get; set; }
    
    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;
    
    [JsonPropertyName("paymentMethod")]
    public PaymentMethodDto PaymentMethod { get; set; } = new();
    
    [JsonPropertyName("paymentSessionId")]
    public string PaymentSessionId { get; set; } = string.Empty;
    
    [JsonPropertyName("status")]
    public string Status { get; set; } = string.Empty;
    
    [JsonPropertyName("contact")]
    public ContactDto Contact { get; set; } = new();
    
    [JsonPropertyName("creditCardDetails")]
    public CreditCardDetailsDto? CreditCardDetails { get; set; }
}

public class PaymentMethodDto
{
    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;
}

public class ContactDto
{
    [JsonPropertyName("email")]
    public string Email { get; set; } = string.Empty;
    
    [JsonPropertyName("phoneNumber")]
    public string PhoneNumber { get; set; } = string.Empty;
    
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;
}

public class CreditCardDetailsDto
{
    [JsonPropertyName("cardNumber")]
    public string CardNumber { get; set; } = string.Empty;
    
    [JsonPropertyName("expiryMonth")]
    public string ExpiryMonth { get; set; } = string.Empty;
    
    [JsonPropertyName("expiryYear")]
    public string ExpiryYear { get; set; } = string.Empty;
    
    [JsonPropertyName("cardholderName")]
    public string CardholderName { get; set; } = string.Empty;
}