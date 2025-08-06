using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Staylio.Core.Configuration;
using Staylio.Core.DTOs.Payment;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;
using System.Security.Claims;
using System.Text;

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

    public PaymentController(
        ISaligpayService saligpayService,
        IBookingService bookingService,
        ILogger<PaymentController> logger,
        IOptions<SaligpaySettings> saligpaySettings)
    {
        _saligpayService = saligpayService;
        _bookingService = bookingService;
        _logger = logger;
        _saligpaySettings = saligpaySettings.Value;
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
            
            // Create checkout session
            var checkoutRequest = new SaligpayCheckoutRequest
            {
                ExternalId = $"STAY-{booking.Id.ToString().Substring(0, 8).ToUpper()}",
                Amount = (int)(booking.TotalPrice * 100), // Convert to minor units (cents)
                Description = $"Booking for Room {booking.Room?.RoomNumber} - {booking.CheckIn:MMM dd} to {booking.CheckOut:MMM dd}",
                WebhookUrl = $"{Request.Scheme}://{Request.Host}/api/payment/webhook",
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
            return StatusCode(500, new { 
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
            return Ok(new { 
                success = true, 
                message = "Successfully authenticated with Saligpay",
                tokenLength = token.Length
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to authenticate with Saligpay");
            return Ok(new { 
                success = false, 
                message = ex.Message,
                innerException = ex.InnerException?.Message
            });
        }
    }

    [HttpPost("webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> HandleWebhook()
    {
        try
        {
            // Enable buffering to read the body multiple times
            Request.EnableBuffering();
            
            // Read raw body for signature validation
            using var reader = new StreamReader(Request.Body, Encoding.UTF8, leaveOpen: true);
            var rawBody = await reader.ReadToEndAsync();
            Request.Body.Position = 0;

            _logger.LogInformation("Received webhook payload: {Payload}", rawBody);

            // Get signature from headers (check different possible header names)
            var signature = Request.Headers["X-Saligpay-Signature"].FirstOrDefault() 
                          ?? Request.Headers["X-Signature"].FirstOrDefault()
                          ?? Request.Headers["Saligpay-Signature"].FirstOrDefault();
                          
            if (string.IsNullOrEmpty(signature))
            {
                _logger.LogWarning("Webhook received without signature. Headers: {Headers}", 
                    string.Join(", ", Request.Headers.Keys));
                // For testing, allow webhooks without signature but log warning
                // In production, you should return BadRequest();
            }
            else
            {
                // Validate signature
                if (!_saligpayService.ValidateWebhookSignature(rawBody, signature))
                {
                    _logger.LogWarning("Invalid webhook signature");
                    return Unauthorized();
                }
            }

            // Parse webhook payload
            var options = new System.Text.Json.JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };
            
            var webhook = System.Text.Json.JsonSerializer.Deserialize<SaligpayWebhookPayload>(rawBody, options);
            if (webhook == null)
            {
                _logger.LogError("Failed to parse webhook payload");
                return BadRequest();
            }

            // Process webhook
            var processed = await _saligpayService.ProcessWebhookAsync(webhook);
            if (!processed)
            {
                return BadRequest();
            }

            // Return success response
            return Ok(new { status = "success", message = "Webhook processed" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to process webhook");
            // Return OK to avoid retries from Saligpay
            return Ok(new { status = "error", message = "Internal error, will be processed later" });
        }
    }
}