using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Staylio.API.DTOs.Auth;
using Staylio.Core.Entities;
using Staylio.Core.Interfaces;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IMapper _mapper;
    private readonly ILogger<AuthController> _logger;

    public AuthController(IAuthService authService, IMapper mapper, ILogger<AuthController> logger)
    {
        _authService = authService;
        _mapper = mapper;
        _logger = logger;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register([FromBody] RegisterDto registerDto)
    {
        try
        {
            var result = await _authService.RegisterAsync(
                registerDto.Name,
                registerDto.Email,
                registerDto.Password,
                registerDto.Phone);

            if (!result.Success)
            {
                return BadRequest(new { message = result.Message });
            }

            var response = new AuthResponseDto
            {
                Token = result.Token,
                Email = result.User!.Email!,
                Name = result.User.Name,
                Role = result.User.Role.ToString(),
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };

            _logger.LogInformation("New user registered: {Email}", registerDto.Email);
            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred during registration");
            return StatusCode(500, new { message = "An error occurred during registration" });
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login([FromBody] LoginDto loginDto)
    {
        try
        {
            var result = await _authService.LoginAsync(loginDto.Email, loginDto.Password);

            if (!result.Success)
            {
                return Unauthorized(new { message = result.Message });
            }

            var response = new AuthResponseDto
            {
                Token = result.Token,
                Email = result.User!.Email!,
                Name = result.User.Name,
                Role = result.User.Role.ToString(),
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };

            _logger.LogInformation("User logged in: {Email}", loginDto.Email);
            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred during login");
            return StatusCode(500, new { message = "An error occurred during login" });
        }
    }
}