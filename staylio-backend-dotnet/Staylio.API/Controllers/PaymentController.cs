using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Staylio.Core.Configuration;
using Staylio.Core.DTOs.Payment;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;
using System.Security.Claims;
using System.Text;
using System.Text.Json;

namespace Staylio.API.Controllers;

public class SyncPaymentRequest
{
    public string SessionId { get; set; } = string.Empty;
}

[ApiController]
[Route("api/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly ISaligpayService _saligpayService;
    private readonly IBookingService _bookingService;
    private readonly ILogger<PaymentController> _logger;
    private readonly SaligpaySettings _saligpaySettings;
    private readonly IConfiguration _configuration;

    public PaymentController(
        ISaligpayService saligpayService,
        IBookingService bookingService,
        ILogger<PaymentController> logger,
        IOptions<SaligpaySettings> saligpaySettings,
        IConfiguration configuration)
    {
        _saligpayService = saligpayService;
        _bookingService = bookingService;
        _logger = logger;
        _saligpaySettings = saligpaySettings.Value;
        _configuration = configuration;
    }

    [HttpPost("checkout/{bookingId}")]
    [Authorize]
    public async Task<ActionResult<SaligpayCheckoutResponse>> CreateCheckoutSession(Guid bookingId)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            // Get booking details
            var booking = await _bookingService.GetBookingByIdAsync(bookingId);
            if (booking == null)
            {
                return NotFound(new { message = "Booking not found" });
            }

            // Verify user owns this booking
            if (booking.UserId.ToString() != userId)
            {
                return Forbid();
            }

            // Log booking details for debugging
            _logger.LogInformation("Creating checkout for booking {BookingId}: TotalPrice={TotalPrice}, Room={RoomNumber}, User={UserEmail}",
                bookingId, booking.TotalPrice, booking.Room?.RoomNumber, booking.User?.Email);

            // Convert USD price to PHP for Saligpay
            // Saligpay expects amounts in PHP (Philippine Peso)
            var usdToPhpRate = _configuration.GetValue<decimal>("CurrencySettings:UsdToPhpExchangeRate", 56.50m);
            var amountInPhp = booking.TotalPrice * usdToPhpRate;

            _logger.LogInformation("Currency conversion: USD {UsdAmount} × {ExchangeRate} = PHP {PhpAmount}",
                booking.TotalPrice, usdToPhpRate, amountInPhp);

            // Create checkout session
            var apiBaseUrl = _configuration["ApiBaseUrl"] ?? $"{Request.Scheme}://{Request.Host}";
            var checkoutRequest = new SaligpayCheckoutRequest
            {
                ExternalId = booking.Id.ToString(), // Use full booking ID as external ID
                Amount = (int)(amountInPhp), // Convert PHP to minor units (centavos)
                Description = $"Booking for Room {booking.Room?.RoomNumber} - {booking.CheckIn:MMM dd} to {booking.CheckOut:MMM dd}",
                WebhookUrl = $"{apiBaseUrl}/api/payment/webhook",
                ReturnUrl = $"{_saligpaySettings.ReturnUrl}?bookingId={bookingId}",
                Contact = new SaligpayContact
                {
                    Name = !string.IsNullOrWhiteSpace(booking.User?.Name) ? booking.User.Name : "Guest User",
                    Email = !string.IsNullOrWhiteSpace(booking.User?.Email) ? booking.User.Email : "guest@example.com",
                    Contact = !string.IsNullOrWhiteSpace(booking.User?.PhoneNumber) ? booking.User.PhoneNumber : "+639000000000"
                },
                Metadata = new Dictionary<string, string>
                {
                    { "bookingId", bookingId.ToString() },
                    { "userId", userId },
                    { "roomNumber", booking.Room?.RoomNumber ?? "" }
                }
            };

            var checkoutResponse = await _saligpayService.CreateCheckoutSessionAsync(checkoutRequest);

            _logger.LogInformation("Created checkout session {SessionId} for booking {BookingId}, CheckoutURL: {CheckoutUrl}, CheckoutId: {CheckoutId}",
                checkoutResponse.SessionId, bookingId, checkoutResponse.CheckoutUrl, checkoutResponse.CheckoutId);

            return Ok(checkoutResponse);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create checkout session for booking {BookingId}", bookingId);
            return StatusCode(500, new
            {
                message = "Failed to create payment session",
                error = ex.Message,
                innerError = ex.InnerException?.Message
            });
        }
    }

    [HttpGet("status/{checkoutId}")]
    [Authorize]
    public async Task<ActionResult<SaligpayPaymentStatus>> GetPaymentStatus(string checkoutId)
    {
        try
        {
            var paymentStatus = await _saligpayService.GetPaymentStatusAsync(checkoutId);
            return Ok(paymentStatus);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get payment status for checkout {CheckoutId}", checkoutId);
            return StatusCode(500, new { message = "Failed to get payment status" });
        }
    }

    [HttpPost("sync-status/{bookingId}")]
    [Authorize]
    public async Task<IActionResult> SyncPaymentStatus(Guid bookingId, [FromBody] SyncPaymentRequest request)
    {
        try
        {
            _logger.LogInformation("Manually syncing payment status for booking {BookingId} with session {SessionId}",
                bookingId, request?.SessionId);

            // Get booking details
            var booking = await _bookingService.GetBookingByIdAsync(bookingId);
            if (booking == null)
            {
                return NotFound(new { message = "Booking not found" });
            }

            // Verify user owns this booking
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (booking.UserId.ToString() != userId)
            {
                return Forbid();
            }

            if (string.IsNullOrEmpty(request?.SessionId))
            {
                return BadRequest(new { message = "Session ID is required" });
            }

            // Get payment status from Saligpay
            var paymentStatus = await _saligpayService.GetPaymentStatusAsync(request.SessionId);

            _logger.LogInformation("Saligpay payment status for booking {BookingId}: Status={Status}, PaymentId={PaymentId}, Amount={Amount}, Currency={Currency}, PaymentMethod={PaymentMethod}",
                bookingId, paymentStatus.Status, paymentStatus.PaymentId, paymentStatus.Amount, paymentStatus.Currency, paymentStatus.PaymentMethod);

            // Update booking based on payment status
            var statusLower = paymentStatus.Status?.ToLower() ?? "";

            if (statusLower == "paid" || statusLower == "success" || statusLower == "completed")
            {
                await _bookingService.UpdatePaymentStatusAsync(bookingId, PaymentStatus.Paid);
                _logger.LogInformation("Updated booking {BookingId} payment status to Paid", bookingId);
                return Ok(new { message = "Payment confirmed", status = "paid", paymentStatus = 1 });
            }
            else if (statusLower == "failed" || statusLower == "cancelled" || statusLower == "expired")
            {
                await _bookingService.UpdatePaymentStatusAsync(bookingId, PaymentStatus.Failed);
                _logger.LogInformation("Updated booking {BookingId} payment status to Failed", bookingId);
                return Ok(new { message = "Payment failed", status = "failed", paymentStatus = 3 });
            }
            else
            {
                _logger.LogInformation("Payment for booking {BookingId} is still pending with status: {Status}", bookingId, paymentStatus.Status);
                return Ok(new { message = "Payment pending", status = "pending", paymentStatus = 0 });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to sync payment status for booking {BookingId}", bookingId);
            return StatusCode(500, new { message = "Failed to sync payment status", error = ex.Message });
        }
    }

    [HttpGet("test-auth")]
    [AllowAnonymous]
    public async Task<IActionResult> TestSaligpayAuth()
    {
        try
        {
            var token = await _saligpayService.GetValidAccessTokenAsync();
            return Ok(new
            {
                success = true,
                message = "Successfully authenticated with Saligpay",
                tokenLength = token.Length
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to authenticate with Saligpay");
            return Ok(new
            {
                success = false,
                message = ex.Message,
                innerException = ex.InnerException?.Message
            });
        }
    }

    [HttpPost("webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> HandleWebhook([FromBody] PaymentWebhookDto paymentData)
    {
        try
        {
            var payloadJson = JsonSerializer.Serialize(paymentData, new JsonSerializerOptions { WriteIndented = true });
            _logger.LogInformation("Received webhook payload: {PaymentData}", payloadJson);

            // Validate payment data
            if (paymentData == null || string.IsNullOrEmpty(paymentData.Id))
            {
                _logger.LogWarning("Invalid payment webhook data received: PaymentData is null or ID is empty");
                return BadRequest(new { message = "Invalid payment data" });
            }

            // Extract booking ID from external ID (now it's the full GUID)
            string bookingIdString = paymentData.ExternalId;
            _logger.LogInformation("Using ExternalId as booking ID: {BookingIdString}", bookingIdString);

            // Log payment details
            _logger.LogInformation("Payment webhook details - ID: {Id}, ExternalId: {ExternalId}, Amount: {Amount}, Status: {Status}, PaymentMethod: {PaymentMethod}, PaymentSessionId: {SessionId}",
                paymentData.Id, paymentData.ExternalId, paymentData.Amount, paymentData.Status,
                paymentData.PaymentMethod?.Type, paymentData.PaymentSessionId);

            // Process payment based on status
            if (!string.IsNullOrEmpty(bookingIdString))
            {
                try
                {
                    // Try to find the booking and update its status
                    var statusLower = paymentData.Status?.ToLower() ?? "";
                    _logger.LogInformation("Processing payment with status: {Status} (lowercase: {StatusLower})",
                        paymentData.Status, statusLower);

                    // Determine the event based on status
                    string eventType = "payment.pending";
                    if (statusLower == "success" || statusLower == "paid" || statusLower == "completed")
                    {
                        eventType = "payment.success";
                    }
                    else if (statusLower == "failed" || statusLower == "cancelled" || statusLower == "expired")
                    {
                        eventType = "payment.failed";
                    }

                    // Parse the booking ID to get the full GUID
                    Guid fullBookingId = Guid.Empty;
                    if (bookingIdString.Length >= 8)
                    {
                        // The bookingIdString is just the first 8 characters, we need to find the full GUID
                        // For now, we'll store it as-is and let the service handle it
                        _logger.LogInformation("Attempting to parse booking ID from string: {BookingIdString}", bookingIdString);
                    }

                    // Convert the webhook into a format the service expects
                    var webhookPayload = new SaligpayWebhookPayload
                    {
                        Event = eventType,
                        Data = new SaligpayPaymentStatus
                        {
                            PaymentId = paymentData.Id,
                            Status = paymentData.Status,
                            Amount = paymentData.Amount,
                            Metadata = new Dictionary<string, string>
                            {
                                { "bookingId", bookingIdString }, // Add bookingId to metadata
                                { "externalId", paymentData.ExternalId },
                                { "paymentSessionId", paymentData.PaymentSessionId }
                            }
                        }
                    };

                    _logger.LogInformation("Created webhook payload with Event: {Event}, PaymentId: {PaymentId}",
                        webhookPayload.Event, webhookPayload.Data.PaymentId);

                    // Process webhook using existing service
                    var processed = await _saligpayService.ProcessWebhookAsync(webhookPayload);
                    if (!processed)
                    {
                        _logger.LogWarning("Failed to process payment webhook through service. Webhook payload: {Payload}",
                            JsonSerializer.Serialize(webhookPayload, new JsonSerializerOptions { WriteIndented = true }));
                    }
                    else
                    {
                        _logger.LogInformation("Successfully processed payment webhook for booking: {BookingId}", bookingIdString);
                    }
                }
                catch (Exception serviceEx)
                {
                    _logger.LogError(serviceEx, "Exception occurred while processing webhook through service. BookingIdString: {BookingIdString}, Status: {Status}",
                        bookingIdString, paymentData.Status);
                }
            }
            else
            {
                _logger.LogWarning("No booking ID extracted, skipping webhook processing");
            }

            // Return success response
            return Ok(new { status = "success", message = "Webhook processed" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to process webhook. Full exception details: {ExceptionMessage}, StackTrace: {StackTrace}",
                ex.Message, ex.StackTrace);
            // Return OK to avoid retries from payment provider
            return Ok(new { status = "error", message = "Internal error, will be processed later" });
        }
    }
}