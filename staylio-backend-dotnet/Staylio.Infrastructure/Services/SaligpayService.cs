using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Staylio.Core.Configuration;
using Staylio.Core.DTOs.Payment;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;

namespace Staylio.Infrastructure.Services;

public class SaligpayService : ISaligpayService
{
    private readonly HttpClient _httpClient;
    private readonly SaligpaySettings _settings;
    private readonly IMemoryCache _cache;
    private readonly ILogger<SaligpayService> _logger;
    private readonly IBookingService _bookingService;

    private const string AccessTokenCacheKey = "saligpay_access_token";
    private const string RefreshTokenCacheKey = "saligpay_refresh_token";

    public SaligpayService(
        HttpClient httpClient,
        IOptions<SaligpaySettings> settings,
        IMemoryCache cache,
        ILogger<SaligpayService> logger,
        IBookingService bookingService)
    {
        _httpClient = httpClient;
        _settings = settings.Value;
        _cache = cache;
        _logger = logger;
        _bookingService = bookingService;

        _httpClient.BaseAddress = new Uri(_settings.BaseUrl);
        _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
    }

    public async Task<string> GetValidAccessTokenAsync()
    {
        // Check if we have a valid cached token
        if (_cache.TryGetValue(AccessTokenCacheKey, out string? cachedToken) && !string.IsNullOrEmpty(cachedToken))
        {
            // Validate the token
            var isValid = await ValidateAccessTokenAsync(cachedToken);
            if (isValid)
            {
                return cachedToken;
            }
        }

        // Try to refresh using refresh token
        if (_cache.TryGetValue(RefreshTokenCacheKey, out string? refreshToken) && !string.IsNullOrEmpty(refreshToken))
        {
            var refreshedToken = await RefreshAccessTokenAsync(refreshToken);
            if (!string.IsNullOrEmpty(refreshedToken))
            {
                return refreshedToken;
            }
        }

        // Get new tokens
        return await AuthenticateAsync();
    }

    private async Task<string> AuthenticateAsync()
    {
        try
        {
            var request = new SaligpayAuthRequest
            {
                ClientId = _settings.ClientId,
                ClientSecret = _settings.ClientSecret
            };

            var response = await _httpClient.PostAsJsonAsync("/api/oauth/authenticate", request);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync();
            _logger.LogInformation("Saligpay auth response: {Response}", json);

            var authResponse = JsonSerializer.Deserialize<SaligpayAuthResponse>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (authResponse == null)
            {
                throw new InvalidOperationException("Failed to authenticate with Saligpay - null response");
            }

            if (!authResponse.Success || authResponse.Data == null)
            {
                throw new InvalidOperationException($"Failed to authenticate with Saligpay - unsuccessful response. Response: {json}");
            }

            if (string.IsNullOrEmpty(authResponse.Data.AccessToken))
            {
                throw new InvalidOperationException($"Failed to authenticate with Saligpay - empty access token. Response: {json}");
            }

            // Cache tokens
            var expiryTime = TimeSpan.FromSeconds(Math.Max(authResponse.Data.ExpiresIn - 300, 60)); // Expire 5 minutes early, minimum 60 seconds
            _cache.Set(AccessTokenCacheKey, authResponse.Data.AccessToken, expiryTime);
            _cache.Set(RefreshTokenCacheKey, authResponse.Data.RefreshToken);

            _logger.LogInformation("Successfully authenticated with Saligpay");
            return authResponse.Data.AccessToken;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to authenticate with Saligpay");
            throw;
        }
    }

    private async Task<string?> RefreshAccessTokenAsync(string refreshToken)
    {
        try
        {
            var request = new { token = refreshToken, clientId = _settings.ClientId };
            var response = await _httpClient.PostAsJsonAsync("/api/oauth/jwt/refresh", request);

            if (!response.IsSuccessStatusCode)
            {
                return null;
            }

            var json = await response.Content.ReadAsStringAsync();
            var authResponse = JsonSerializer.Deserialize<SaligpayAuthResponse>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (authResponse == null || !authResponse.Success || authResponse.Data == null)
            {
                return null;
            }

            // Cache new tokens
            var expiryTime = TimeSpan.FromSeconds(Math.Max(authResponse.Data.ExpiresIn - 300, 60));
            _cache.Set(AccessTokenCacheKey, authResponse.Data.AccessToken, expiryTime);
            _cache.Set(RefreshTokenCacheKey, authResponse.Data.RefreshToken);

            _logger.LogInformation("Successfully refreshed Saligpay access token");
            return authResponse.Data.AccessToken;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to refresh Saligpay access token");
            return null;
        }
    }

    private async Task<bool> ValidateAccessTokenAsync(string accessToken)
    {
        try
        {
            var request = new { accessToken };
            var response = await _httpClient.PostAsJsonAsync("/api/oauth/jwt/validate/access", request);
            return response.IsSuccessStatusCode;
        }
        catch
        {
            return false;
        }
    }

    public async Task<SaligpayCheckoutResponse> CreateCheckoutSessionAsync(SaligpayCheckoutRequest request)
    {
        try
        {
            var accessToken = await GetValidAccessTokenAsync();

            var jsonRequest = JsonSerializer.Serialize(request);
            _logger.LogInformation("Sending Saligpay checkout request: {Request}", jsonRequest);

            using var requestMessage = new HttpRequestMessage(HttpMethod.Post, "/api/checkout");
            requestMessage.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            requestMessage.Content = new StringContent(jsonRequest, Encoding.UTF8, "application/json");

            var response = await _httpClient.SendAsync(requestMessage);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("Saligpay checkout API error: Status {StatusCode}, Response: {Response}, Request: {Request}",
                    response.StatusCode, errorContent, jsonRequest);
                throw new InvalidOperationException($"Saligpay API error: {response.StatusCode} - {errorContent}");
            }

            var json = await response.Content.ReadAsStringAsync();
            _logger.LogInformation("Saligpay checkout response: {Response}", json);

            // First, try to deserialize as a wrapped response similar to auth
            var jsonDoc = JsonDocument.Parse(json);
            SaligpayCheckoutResponse? checkoutResponse = null;

            if (jsonDoc.RootElement.TryGetProperty("data", out var dataElement))
            {
                // Response is wrapped in a data object
                checkoutResponse = JsonSerializer.Deserialize<SaligpayCheckoutResponse>(dataElement.GetRawText(), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            }
            else
            {
                // Try direct deserialization
                checkoutResponse = JsonSerializer.Deserialize<SaligpayCheckoutResponse>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            }

            if (checkoutResponse == null)
            {
                throw new InvalidOperationException($"Failed to create checkout session - null response. Raw: {json}");
            }

            _logger.LogInformation("Created Saligpay checkout session: SessionId={SessionId}, CheckoutUrl={CheckoutUrl}, SessionToken={SessionToken}, Status={Status}",
                checkoutResponse.SessionId, checkoutResponse.CheckoutUrl, checkoutResponse.SessionToken, checkoutResponse.Status);
            return checkoutResponse;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create Saligpay checkout session");
            throw;
        }
    }

    public async Task<SaligpayPaymentStatus> GetPaymentStatusAsync(string checkoutId)
    {
        try
        {
            var accessToken = await GetValidAccessTokenAsync();

            _logger.LogInformation("Getting payment status for checkout: {CheckoutId}", checkoutId);

            // Try different endpoints for getting payment status
            var endpoints = new[] { $"/api/payments/{checkoutId}", $"/api/checkout/{checkoutId}/status", $"/api/checkout/status/{checkoutId}" };

            foreach (var endpoint in endpoints)
            {
                try
                {
                    _logger.LogInformation("Trying payment status endpoint: {Endpoint}", endpoint);
                    using var requestMessage = new HttpRequestMessage(HttpMethod.Get, endpoint);
                    requestMessage.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                    var response = await _httpClient.SendAsync(requestMessage);

                    var json = await response.Content.ReadAsStringAsync();
                    _logger.LogInformation("Saligpay payment status response: Status={StatusCode}, Response={Response}",
                        response.StatusCode, json);

                    if (response.IsSuccessStatusCode)
                    {
                        // Try to parse as wrapped response first
                        var jsonDoc = JsonDocument.Parse(json);
                        SaligpayPaymentStatus? paymentStatus = null;

                        if (jsonDoc.RootElement.TryGetProperty("data", out var dataElement))
                        {
                            // Response is wrapped in a data object
                            paymentStatus = JsonSerializer.Deserialize<SaligpayPaymentStatus>(dataElement.GetRawText(), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                        }
                        else
                        {
                            // Try direct deserialization
                            paymentStatus = JsonSerializer.Deserialize<SaligpayPaymentStatus>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                        }

                        if (paymentStatus != null)
                        {
                            paymentStatus.Normalize();
                            _logger.LogInformation("Successfully parsed payment status from endpoint {Endpoint}: PaymentId={PaymentId}, Status={Status}, Amount={Amount}",
                                endpoint, paymentStatus.PaymentId, paymentStatus.Status, paymentStatus.Amount);
                            return paymentStatus;
                        }
                    }
                    else
                    {
                        _logger.LogWarning("Endpoint {Endpoint} returned error: Status {StatusCode}, Response: {Response}",
                            endpoint, response.StatusCode, json);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Failed to get payment status from endpoint: {Endpoint}", endpoint);
                }
            }

            throw new InvalidOperationException($"Failed to get payment status from any endpoint for checkout: {checkoutId}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get payment status for checkout: {CheckoutId}", checkoutId);
            throw;
        }
    }

    public bool ValidateWebhookSignature(string payload, string signature)
    {
        try
        {
            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(_settings.WebhookSecret));
            var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
            var computedSignature = Convert.ToBase64String(computedHash);

            return computedSignature == signature;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to validate webhook signature");
            return false;
        }
    }

    public async Task<bool> ProcessWebhookAsync(SaligpayWebhookPayload webhook)
    {
        try
        {
            _logger.LogInformation("Processing Saligpay webhook: {Event} for payment: {PaymentId}",
                webhook.Event, webhook.Data.PaymentId);

            // Try to get booking ID from metadata
            Guid bookingId = Guid.Empty;
            string bookingIdStr = null;

            // First try to get the externalId from metadata (now it's the full booking GUID)
            if (webhook.Data.Metadata.TryGetValue("externalId", out var externalId) &&
                !string.IsNullOrEmpty(externalId))
            {
                bookingIdStr = externalId;
                _logger.LogInformation("Using externalId as booking ID: {BookingIdStr}", bookingIdStr);
            }
            // Otherwise try bookingId directly from metadata
            else if (webhook.Data.Metadata.TryGetValue("bookingId", out bookingIdStr))
            {
                _logger.LogInformation("Found booking ID in metadata: {BookingIdStr}", bookingIdStr);
            }

            // Try to parse the booking ID
            if (!string.IsNullOrEmpty(bookingIdStr) && Guid.TryParse(bookingIdStr, out bookingId))
            {
                _logger.LogInformation("Successfully parsed booking ID: {BookingId}", bookingId);
            }
            else
            {
                _logger.LogWarning("Failed to parse booking ID from string: {BookingIdStr}", bookingIdStr);
            }

            if (bookingId == Guid.Empty)
            {
                _logger.LogWarning("Booking ID not found or invalid in webhook metadata. ExternalId: {ExternalId}, BookingIdStr: {BookingIdStr}",
                    externalId, bookingIdStr);
                return false;
            }

            // Map the payment status from the webhook data instead of event type
            var incomingStatus = (webhook.Data.Status ?? "").ToUpper();
            _logger.LogInformation("Processing payment status: {Status} (uppercase: {IncomingStatus}) for booking: {BookingId}", 
                webhook.Data.Status, incomingStatus, bookingId);
            
            PaymentStatus paymentStatus;
            switch (incomingStatus)
            {
                case "COMPLETED":
                case "SUCCESS":
                case "PAID":
                    paymentStatus = PaymentStatus.Paid;
                    _logger.LogInformation("Mapping status {Status} to Paid for booking: {BookingId}", incomingStatus, bookingId);
                    break;
                    
                case "FAILED":
                case "FAILURE":
                case "ERROR":
                    paymentStatus = PaymentStatus.Failed;
                    _logger.LogInformation("Mapping status {Status} to Failed for booking: {BookingId}", incomingStatus, bookingId);
                    break;
                    
                case "REFUNDED":
                    paymentStatus = PaymentStatus.Failed; // Map refunded to failed since we don't have a refunded status
                    _logger.LogInformation("Mapping status {Status} to Failed (refunded) for booking: {BookingId}", incomingStatus, bookingId);
                    break;
                    
                case "CANCELLED":
                case "CANCELED":
                    paymentStatus = PaymentStatus.Failed;
                    _logger.LogInformation("Mapping status {Status} to Failed (cancelled) for booking: {BookingId}", incomingStatus, bookingId);
                    break;
                    
                case "PROCESSING":
                case "PENDING":
                    paymentStatus = PaymentStatus.Pending;
                    _logger.LogInformation("Mapping status {Status} to Pending for booking: {BookingId}", incomingStatus, bookingId);
                    break;
                    
                default:
                    paymentStatus = PaymentStatus.Pending;
                    _logger.LogWarning("Unknown payment status: {Status}, defaulting to Pending for booking: {BookingId}", 
                        incomingStatus, bookingId);
                    break;
            }
            
            // Update the booking payment status
            await _bookingService.UpdatePaymentStatusAsync(bookingId, paymentStatus);
            _logger.LogInformation("Updated booking {BookingId} payment status to {Status}", bookingId, paymentStatus);

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to process webhook");
            return false;
        }
    }
}