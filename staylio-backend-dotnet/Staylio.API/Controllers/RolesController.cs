using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Staylio.Core.Enums;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class RolesController : ControllerBase
{
    private readonly ILogger<RolesController> _logger;

    public RolesController(ILogger<RolesController> logger)
    {
        _logger = logger;
    }

    [HttpGet]
    public ActionResult<IEnumerable<RoleDto>> GetRoles()
    {
        var roles = new List<RoleDto>
        {
            new RoleDto
            {
                Id = "admin",
                Name = "Administrator",
                Description = "Full system access with all permissions",
                Permissions = new[]
                {
                    "dashboard.view", "dashboard.analytics",
                    "suites.view", "suites.create", "suites.edit", "suites.delete",
                    "bookings.view", "bookings.create", "bookings.edit", "bookings.cancel",
                    "availability.view", "availability.manage",
                    "amenities.view", "amenities.create", "amenities.edit", "amenities.delete",
                    "pricing.view", "pricing.manage",
                    "users.view", "users.create", "users.edit", "users.delete",
                    "roles.view", "roles.manage",
                    "settings.view", "settings.manage"
                }
            },
            new RoleDto
            {
                Id = "user",
                Name = "User",
                Description = "Standard user with booking capabilities",
                Permissions = new[]
                {
                    "bookings.view", "bookings.create", "bookings.cancel",
                    "suites.view", "availability.view"
                }
            },
            new RoleDto
            {
                Id = "frontdesk",
                Name = "Front Desk",
                Description = "Hotel staff for managing check-ins and guest services",
                Permissions = new[]
                {
                    "dashboard.view",
                    "suites.view",
                    "bookings.view", "bookings.create", "bookings.edit",
                    "availability.view"
                }
            },
            new RoleDto
            {
                Id = "manager",
                Name = "Manager",
                Description = "Hotel manager with extended permissions",
                Permissions = new[]
                {
                    "dashboard.view", "dashboard.analytics",
                    "suites.view", "suites.create", "suites.edit",
                    "bookings.view", "bookings.create", "bookings.edit", "bookings.cancel",
                    "availability.view", "availability.manage",
                    "amenities.view", "amenities.create", "amenities.edit",
                    "pricing.view", "pricing.manage",
                    "users.view", "users.create", "users.edit"
                }
            }
        };

        return Ok(roles);
    }

    [HttpGet("{id}")]
    public ActionResult<RoleDto> GetRole(string id)
    {
        var roles = GetRoles().Value;
        var role = roles?.FirstOrDefault(r => r.Id == id);
        
        if (role == null)
        {
            return NotFound();
        }

        return Ok(role);
    }

    [HttpGet("permissions")]
    public ActionResult<IEnumerable<PermissionModuleDto>> GetPermissions()
    {
        var modules = new List<PermissionModuleDto>
        {
            new PermissionModuleDto
            {
                Id = "dashboard",
                Name = "Dashboard",
                Permissions = new[] { "view", "analytics" }
            },
            new PermissionModuleDto
            {
                Id = "suites",
                Name = "Suite Management",
                Permissions = new[] { "view", "create", "edit", "delete" }
            },
            new PermissionModuleDto
            {
                Id = "bookings",
                Name = "Bookings",
                Permissions = new[] { "view", "create", "edit", "cancel" }
            },
            new PermissionModuleDto
            {
                Id = "availability",
                Name = "Availability",
                Permissions = new[] { "view", "manage" }
            },
            new PermissionModuleDto
            {
                Id = "amenities",
                Name = "Amenities",
                Permissions = new[] { "view", "create", "edit", "delete" }
            },
            new PermissionModuleDto
            {
                Id = "pricing",
                Name = "Pricing Rules",
                Permissions = new[] { "view", "manage" }
            },
            new PermissionModuleDto
            {
                Id = "users",
                Name = "User Management",
                Permissions = new[] { "view", "create", "edit", "delete" }
            },
            new PermissionModuleDto
            {
                Id = "roles",
                Name = "Role Management",
                Permissions = new[] { "view", "manage" }
            },
            new PermissionModuleDto
            {
                Id = "settings",
                Name = "Settings",
                Permissions = new[] { "view", "manage" }
            }
        };

        return Ok(modules);
    }
}

public class RoleDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string[] Permissions { get; set; } = Array.Empty<string>();
}

public class PermissionModuleDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string[] Permissions { get; set; } = Array.Empty<string>();
}