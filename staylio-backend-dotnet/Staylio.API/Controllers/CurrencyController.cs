using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Text.Json;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CurrencyController : ControllerBase
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<CurrencyController> _logger;
    private static readonly Dictionary<string, (double rate, DateTime timestamp)> _cache = new();
    private static readonly TimeSpan CacheExpiry = TimeSpan.FromMinutes(5);

    public CurrencyController(IHttpClientFactory httpClientFactory, ILogger<CurrencyController> logger)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    [HttpGet("rate")]
    public async Task<IActionResult> GetExchangeRate([FromQuery] string from = "USD", [FromQuery] string to = "PHP")
    {
        try
        {
            var cacheKey = $"{from}_{to}";
            
            // Check cache
            if (_cache.TryGetValue(cacheKey, out var cached) && DateTime.UtcNow - cached.timestamp < CacheExpiry)
            {
                return Ok(new { from, to, rate = cached.rate, cached = true });
            }

            // For demo purposes, return static rates
            // In production, you would call the actual forex API here
            double rate = 1.0;
            
            if (from == "USD" && to == "PHP")
            {
                rate = 56.50; // Approximate USD to PHP rate
            }
            else if (from == "PHP" && to == "USD")
            {
                rate = 0.0177; // Approximate PHP to USD rate
            }
            else if (from == to)
            {
                rate = 1.0;
            }

            // Cache the result
            _cache[cacheKey] = (rate, DateTime.UtcNow);

            return Ok(new { from, to, rate, cached = false });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching exchange rate");
            return StatusCode(500, new { error = "Failed to fetch exchange rate" });
        }
    }

    [HttpPost("convert")]
    public IActionResult ConvertCurrency([FromBody] ConvertRequest request)
    {
        try
        {
            if (request.From == request.To)
            {
                return Ok(new { 
                    amount = request.Amount,
                    from = request.From,
                    to = request.To,
                    converted = request.Amount,
                    rate = 1.0
                });
            }

            // Get rate
            var cacheKey = $"{request.From}_{request.To}";
            double rate = 1.0;
            
            if (_cache.TryGetValue(cacheKey, out var cached) && DateTime.UtcNow - cached.timestamp < CacheExpiry)
            {
                rate = cached.rate;
            }
            else
            {
                // Use static rates for demo
                if (request.From == "USD" && request.To == "PHP")
                {
                    rate = 56.50;
                }
                else if (request.From == "PHP" && request.To == "USD")
                {
                    rate = 0.0177;
                }
                
                _cache[cacheKey] = (rate, DateTime.UtcNow);
            }

            var converted = request.Amount * rate;
            
            return Ok(new { 
                amount = request.Amount,
                from = request.From,
                to = request.To,
                converted,
                rate
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error converting currency");
            return StatusCode(500, new { error = "Failed to convert currency" });
        }
    }
}

public class ConvertRequest
{
    public double Amount { get; set; }
    public string From { get; set; } = "USD";
    public string To { get; set; } = "PHP";
}