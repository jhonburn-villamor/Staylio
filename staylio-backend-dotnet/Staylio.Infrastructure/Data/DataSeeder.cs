using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Staylio.Core.Entities;
using Staylio.Core.Enums;

namespace Staylio.Infrastructure.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<ApplicationDbContext>>();

        try
        {
            // Apply any pending migrations
            await context.Database.MigrateAsync();

            // Seed admin user
            await SeedAdminUser(userManager, logger);

            // Seed rooms
            await SeedRooms(context, logger);

            // Seed optional beds
            await SeedOptionalBeds(context, logger);

            // Seed amenities
            await SeedAmenities(context, logger);

            await context.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database");
            throw;
        }
    }

    private static async Task SeedAdminUser(UserManager<ApplicationUser> userManager, ILogger<ApplicationDbContext> logger)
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
                Name = "System Administrator",
                EmailConfirmed = true,
                Role = UserRole.Admin,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var result = await userManager.CreateAsync(adminUser, adminPassword);
            if (result.Succeeded)
            {
                logger.LogInformation("Admin user created successfully");
            }
            else
            {
                logger.LogError("Failed to create admin user: {Errors}", string.Join(", ", result.Errors.Select(e => e.Description)));
            }
        }
    }

    private static async Task SeedRooms(ApplicationDbContext context, ILogger<ApplicationDbContext> logger)
    {
        if (await context.Rooms.AnyAsync())
        {
            logger.LogInformation("Rooms already seeded");
            return;
        }

        var rooms = new List<Room>
        {
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "101",
                Title = "Standard Room",
                Description = "Comfortable and modern room with all essential amenities for a pleasant stay",
                Type = RoomType.Standard,
                BedType = BedType.Queen,
                Status = RoomStatus.Available,
                Price = 129.00m,
                Size = 25,
                Floor = 1,
                Capacity = new RoomCapacity { Adults = 2, Children = 1 },
                Amenities = new List<RoomAmenity> { RoomAmenity.Wifi, RoomAmenity.Tv, RoomAmenity.AirConditioning, RoomAmenity.Safe },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/standard-room.jpg", Caption = "Standard Room" }
                },
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "201",
                Title = "Deluxe Room",
                Description = "Spacious room with premium furnishings and city views for a luxurious experience",
                Type = RoomType.Deluxe,
                BedType = BedType.King,
                Status = RoomStatus.Available,
                Price = 199.00m,
                Size = 35,
                Floor = 2,
                Capacity = new RoomCapacity { Adults = 2, Children = 2 },
                Amenities = new List<RoomAmenity> 
                { 
                    RoomAmenity.Wifi, RoomAmenity.Tv, RoomAmenity.AirConditioning, 
                    RoomAmenity.Minibar, RoomAmenity.OceanView, RoomAmenity.Balcony 
                },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/deluxe-room.jpg", Caption = "Deluxe Room" }
                },
                Rating = 4.8m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "301",
                Title = "Executive Suite",
                Description = "Luxury suite with separate living area and premium amenities for the ultimate comfort",
                Type = RoomType.Suite,
                BedType = BedType.King,
                Status = RoomStatus.Available,
                Price = 349.00m,
                Size = 65,
                Floor = 3,
                Capacity = new RoomCapacity { Adults = 4, Children = 2 },
                Amenities = new List<RoomAmenity> 
                { 
                    RoomAmenity.Wifi, RoomAmenity.Tv, RoomAmenity.AirConditioning, 
                    RoomAmenity.Minibar, RoomAmenity.OceanView, RoomAmenity.Balcony,
                    RoomAmenity.Kitchenette, RoomAmenity.RoomService, RoomAmenity.Safe
                },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/suite-room.jpg", Caption = "Executive Suite" }
                },
                Rating = 4.9m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "102",
                Title = "Standard Twin Room",
                Description = "Comfortable room with two single beds, perfect for friends or colleagues",
                Type = RoomType.Standard,
                BedType = BedType.Twin,
                Status = RoomStatus.Available,
                Price = 139.00m,
                Size = 28,
                Floor = 1,
                Capacity = new RoomCapacity { Adults = 2, Children = 0 },
                Amenities = new List<RoomAmenity> { RoomAmenity.Wifi, RoomAmenity.Tv, RoomAmenity.AirConditioning, RoomAmenity.Safe },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/standard-room.jpg", Caption = "Twin Room" }
                },
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Room
            {
                Id = Guid.NewGuid(),
                RoomNumber = "401",
                Title = "Presidential Suite",
                Description = "The pinnacle of luxury with panoramic views, butler service, and exclusive amenities",
                Type = RoomType.Presidential,
                BedType = BedType.King,
                Status = RoomStatus.Available,
                Price = 599.00m,
                Size = 120,
                Floor = 4,
                Capacity = new RoomCapacity { Adults = 6, Children = 4 },
                Amenities = new List<RoomAmenity> 
                { 
                    RoomAmenity.Wifi, RoomAmenity.Tv, RoomAmenity.AirConditioning, 
                    RoomAmenity.Minibar, RoomAmenity.OceanView, RoomAmenity.Balcony,
                    RoomAmenity.Kitchenette, RoomAmenity.RoomService, RoomAmenity.Safe,
                    RoomAmenity.Parking
                },
                Images = new List<RoomImage> 
                { 
                    new RoomImage { Url = "/images/rooms/suite-room.jpg", Caption = "Presidential Suite" }
                },
                Rating = 5.0m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        await context.Rooms.AddRangeAsync(rooms);
        logger.LogInformation("Seeded {Count} rooms", rooms.Count);
    }

    private static async Task SeedOptionalBeds(ApplicationDbContext context, ILogger<ApplicationDbContext> logger)
    {
        if (await context.OptionalBeds.AnyAsync())
        {
            logger.LogInformation("Optional beds already seeded");
            return;
        }

        var optionalBeds = new List<OptionalBed>
        {
            new OptionalBed
            {
                Id = Guid.NewGuid(),
                Name = "Extra Single Bed",
                Description = "Additional single bed for extra guest accommodation",
                Type = "Single",
                Price = 35.00m,
                MaxQuantity = 2,
                IsActive = true,
                SuitableForRoomTypes = new List<int> { 0, 1, 2 }, // Standard, Deluxe, Suite
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new OptionalBed
            {
                Id = Guid.NewGuid(),
                Name = "Baby Crib",
                Description = "Safe and comfortable crib for infants up to 2 years",
                Type = "Crib",
                Price = 20.00m,
                MaxQuantity = 1,
                IsActive = true,
                SuitableForRoomTypes = new List<int>(), // Available for all room types
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new OptionalBed
            {
                Id = Guid.NewGuid(),
                Name = "Rollaway Bed",
                Description = "Portable bed with comfortable mattress for additional sleeping space",
                Type = "Rollaway",
                Price = 45.00m,
                MaxQuantity = 1,
                IsActive = true,
                SuitableForRoomTypes = new List<int> { 1, 2, 3, 4 }, // Deluxe and above
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        await context.OptionalBeds.AddRangeAsync(optionalBeds);
        logger.LogInformation("Seeded {Count} optional beds", optionalBeds.Count);
    }

    private static async Task SeedAmenities(ApplicationDbContext context, ILogger<ApplicationDbContext> logger)
    {
        if (await context.Amenities.AnyAsync())
        {
            logger.LogInformation("Amenities already seeded");
            return;
        }

        var amenities = new List<Amenity>
        {
            // Room Features
            new Amenity { Id = Guid.NewGuid(), Name = "Air Conditioning", Icon = "wind", Category = AmenityCategory.RoomFeatures, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Heating", Icon = "flame", Category = AmenityCategory.RoomFeatures, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Desk/Workspace", Icon = "computer", Category = AmenityCategory.RoomFeatures, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Seating Area", Icon = "sofa", Category = AmenityCategory.RoomFeatures, DisplayOrder = 4 },
            new Amenity { Id = Guid.NewGuid(), Name = "Wardrobe/Closet", Icon = "archive", Category = AmenityCategory.RoomFeatures, DisplayOrder = 5 },
            new Amenity { Id = Guid.NewGuid(), Name = "Safe", Icon = "lock", Category = AmenityCategory.RoomFeatures, DisplayOrder = 6 },
            new Amenity { Id = Guid.NewGuid(), Name = "Iron & Ironing Board", Icon = "shirt", Category = AmenityCategory.RoomFeatures, DisplayOrder = 7 },
            
            // Bathroom
            new Amenity { Id = Guid.NewGuid(), Name = "Private Bathroom", Icon = "droplet", Category = AmenityCategory.Bathroom, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Shower", Icon = "droplets", Category = AmenityCategory.Bathroom, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Bathtub", Icon = "bath", Category = AmenityCategory.Bathroom, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Hair Dryer", Icon = "wind", Category = AmenityCategory.Bathroom, DisplayOrder = 4 },
            new Amenity { Id = Guid.NewGuid(), Name = "Toiletries", Icon = "package", Category = AmenityCategory.Bathroom, DisplayOrder = 5 },
            new Amenity { Id = Guid.NewGuid(), Name = "Bathrobe", Icon = "shirt", Category = AmenityCategory.Bathroom, DisplayOrder = 6 },
            new Amenity { Id = Guid.NewGuid(), Name = "Slippers", Icon = "footprints", Category = AmenityCategory.Bathroom, DisplayOrder = 7 },
            
            // Entertainment
            new Amenity { Id = Guid.NewGuid(), Name = "TV", Icon = "tv", Category = AmenityCategory.Entertainment, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Cable/Satellite Channels", Icon = "tv-2", Category = AmenityCategory.Entertainment, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Streaming Services", Icon = "play-circle", Category = AmenityCategory.Entertainment, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Sound System", Icon = "speaker", Category = AmenityCategory.Entertainment, DisplayOrder = 4 },
            
            // Connectivity
            new Amenity { Id = Guid.NewGuid(), Name = "Free WiFi", Icon = "wifi", Category = AmenityCategory.Connectivity, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "High-Speed Internet", Icon = "zap", Category = AmenityCategory.Connectivity, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "USB Charging Ports", Icon = "plug", Category = AmenityCategory.Connectivity, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "International Power Outlets", Icon = "globe", Category = AmenityCategory.Connectivity, DisplayOrder = 4 },
            
            // Food & Drink
            new Amenity { Id = Guid.NewGuid(), Name = "Minibar", Icon = "wine", Category = AmenityCategory.FoodAndDrink, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Coffee/Tea Maker", Icon = "coffee", Category = AmenityCategory.FoodAndDrink, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Kitchenette", Icon = "utensils", Category = AmenityCategory.FoodAndDrink, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Refrigerator", Icon = "square", Category = AmenityCategory.FoodAndDrink, DisplayOrder = 4 },
            new Amenity { Id = Guid.NewGuid(), Name = "Microwave", Icon = "box", Category = AmenityCategory.FoodAndDrink, DisplayOrder = 5 },
            
            // Services
            new Amenity { Id = Guid.NewGuid(), Name = "24/7 Room Service", Icon = "bell", Category = AmenityCategory.Services, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Daily Housekeeping", Icon = "sparkles", Category = AmenityCategory.Services, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Laundry Service", Icon = "shirt", Category = AmenityCategory.Services, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Concierge Service", Icon = "user-check", Category = AmenityCategory.Services, DisplayOrder = 4 },
            
            // Accessibility
            new Amenity { Id = Guid.NewGuid(), Name = "Wheelchair Accessible", Icon = "accessibility", Category = AmenityCategory.Accessibility, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Elevator Access", Icon = "square-stack", Category = AmenityCategory.Accessibility, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Grab Rails", Icon = "grip-horizontal", Category = AmenityCategory.Accessibility, DisplayOrder = 3 },
            
            // Views
            new Amenity { Id = Guid.NewGuid(), Name = "Ocean View", Icon = "waves", Category = AmenityCategory.Views, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "City View", Icon = "building", Category = AmenityCategory.Views, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "Garden View", Icon = "trees", Category = AmenityCategory.Views, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Pool View", Icon = "droplet", Category = AmenityCategory.Views, DisplayOrder = 4 },
            new Amenity { Id = Guid.NewGuid(), Name = "Balcony/Terrace", Icon = "square", Category = AmenityCategory.Views, DisplayOrder = 5 },
            
            // Safety
            new Amenity { Id = Guid.NewGuid(), Name = "Smoke Detector", Icon = "alert-circle", Category = AmenityCategory.Safety, DisplayOrder = 1 },
            new Amenity { Id = Guid.NewGuid(), Name = "Fire Extinguisher", Icon = "flame", Category = AmenityCategory.Safety, DisplayOrder = 2 },
            new Amenity { Id = Guid.NewGuid(), Name = "First Aid Kit", Icon = "heart", Category = AmenityCategory.Safety, DisplayOrder = 3 },
            new Amenity { Id = Guid.NewGuid(), Name = "Security Camera", Icon = "camera", Category = AmenityCategory.Safety, DisplayOrder = 4 },
            new Amenity { Id = Guid.NewGuid(), Name = "24/7 Security", Icon = "shield", Category = AmenityCategory.Safety, DisplayOrder = 5 }
        };

        // Set timestamps
        foreach (var amenity in amenities)
        {
            amenity.IsActive = true;
            amenity.CreatedAt = DateTime.UtcNow;
            amenity.UpdatedAt = DateTime.UtcNow;
        }

        await context.Amenities.AddRangeAsync(amenities);
        logger.LogInformation("Seeded {Count} amenities", amenities.Count);
    }
}