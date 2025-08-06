namespace Staylio.Core.Configuration;

public class SaligpaySettings
{
    public string BaseUrl { get; set; } = "https://apisaligpay.microsource.com.ph";
    public string ClientId { get; set; } = string.Empty;
    public string ClientSecret { get; set; } = string.Empty;
    public string WebhookSecret { get; set; } = string.Empty;
    public string ReturnUrl { get; set; } = string.Empty;
    public string CancelUrl { get; set; } = string.Empty;
    public int TokenExpiryMinutes { get; set; } = 55; // Refresh before 60 minutes
}