using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Staylio.Core.Entities;
using Staylio.Core.Enums;

namespace Staylio.Infrastructure.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();

        // Ensure database is created
        await context.Database.MigrateAsync();

        // Create roles
        await CreateRolesAsync(roleManager);

        // Create admin user
        await CreateAdminUserAsync(userManager);

        // Seed sample rooms
        await SeedRoomsAsync(context);
    }

    private static async Task CreateRolesAsync(RoleManager<IdentityRole<Guid>> roleManager)
    {
        string[] roles = { "Admin", "User" };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole<Guid>(role));
            }
        }
    }

    private static async Task CreateAdminUserAsync(UserManager<ApplicationUser> userManager)
    {
        const string adminEmail = "admin@staylio.com";
        const string adminPassword = "Admin123!";

        var adminUser = await userManager.FindByEmailAsync(adminEmail);
        if (adminUser == null)
        {
            adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                Name = "System Admin",
                Role = UserRole.Admin,
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var result = await userManager.CreateAsync(adminUser, adminPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");
            }
        }
    }

    private static async Task SeedRoomsAsync(ApplicationDbContext context)
    {
        if (await context.Rooms.AnyAsync())
        {
            return; // Rooms already seeded
        }

        var rooms = new List<Room>
        {
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "101",
                Type = RoomType.Standard,
                Title = "Standard Room - City View",
                Description = "Comfortable standard room with city view, perfect for business travelers",
                Price = 99.99m,
                Capacity = new RoomCapacity { Adults = 2, Children = 1 },
                Amenities = new List<RoomAmenity> { RoomAmenity.Wifi, RoomAmenity.Tv, RoomAmenity.AirConditioning },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/standard-room.jpg", Caption = "Standard Room view" },
                    new RoomImage { Url = "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop", Caption = "Standard Room view" }
                },
                Size = 25,
                BedType = BedType.Queen,
                Status = RoomStatus.Available,
                Floor = 1,
                LastCleaned = DateTime.UtcNow,
                Rating = 4.5m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "201",
                Type = RoomType.Deluxe,
                Title = "Deluxe Room - Ocean View",
                Description = "Spacious deluxe room with stunning ocean view and premium amenities",
                Price = 149.99m,
                Capacity = new RoomCapacity { Adults = 2, Children = 2 },
                Amenities = new List<RoomAmenity> 
                { 
                    RoomAmenity.Wifi, 
                    RoomAmenity.Tv, 
                    RoomAmenity.AirConditioning, 
                    RoomAmenity.Minibar, 
                    RoomAmenity.OceanView,
                    RoomAmenity.RoomService
                },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/deluxe-room.jpg", Caption = "Deluxe Ocean view" },
                    new RoomImage { Url = "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&auto=format&fit=crop", Caption = "Deluxe Ocean view" }
                },
                Size = 35,
                BedType = BedType.King,
                Status = RoomStatus.Available,
                Floor = 2,
                LastCleaned = DateTime.UtcNow,
                Rating = 4.8m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "301",
                Type = RoomType.Suite,
                Title = "Executive Suite",
                Description = "Luxurious suite with separate living area, perfect for extended stays",
                Price = 249.99m,
                Capacity = new RoomCapacity { Adults = 4, Children = 2 },
                Amenities = new List<RoomAmenity> 
                { 
                    RoomAmenity.Wifi, 
                    RoomAmenity.Tv, 
                    RoomAmenity.AirConditioning, 
                    RoomAmenity.Minibar, 
                    RoomAmenity.OceanView,
                    RoomAmenity.Balcony,
                    RoomAmenity.Kitchenette,
                    RoomAmenity.RoomService,
                    RoomAmenity.Safe
                },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/suite-room.jpg", Caption = "Executive Suite" },
                    new RoomImage { Url = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop", Caption = "Executive Suite" }
                },
                Size = 65,
                BedType = BedType.King,
                Status = RoomStatus.Available,
                Floor = 3,
                LastCleaned = DateTime.UtcNow,
                Rating = 4.9m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        await context.Rooms.AddRangeAsync(rooms);
        await context.SaveChangesAsync();
    }
}