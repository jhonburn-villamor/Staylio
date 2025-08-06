using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Staylio.Core.Entities;
using Staylio.Core.Enums;
using System.Text.Json;

namespace Staylio.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Room> Rooms { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<BlockedPeriod> BlockedPeriods { get; set; }
    public DbSet<OptionalBed> OptionalBeds { get; set; }
    public DbSet<Amenity> Amenities { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User entity configuration
        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(e => e.Name).HasMaxLength(50).IsRequired();
            entity.Property(e => e.Phone).HasMaxLength(20);
            entity.Property(e => e.Role).HasConversion<string>();
            
            entity.OwnsOne(e => e.Address, address =>
            {
                address.Property(a => a.Street).HasMaxLength(100);
                address.Property(a => a.City).HasMaxLength(50);
                address.Property(a => a.State).HasMaxLength(50);
                address.Property(a => a.ZipCode).HasMaxLength(20);
                address.Property(a => a.Country).HasMaxLength(50);
            });
        });

        // Room entity configuration
        modelBuilder.Entity<Room>(entity =>
        {
            entity.HasIndex(e => e.RoomNumber).IsUnique();
            entity.HasIndex(e => new { e.Type, e.Price });
            entity.HasIndex(e => e.Status);

            entity.Property(e => e.RoomNumber).HasMaxLength(20).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(500).IsRequired();
            entity.Property(e => e.Price).HasPrecision(10, 2);
            entity.Property(e => e.Rating).HasPrecision(3, 2);
            entity.Property(e => e.Type).HasConversion<string>();
            entity.Property(e => e.BedType).HasConversion<string>();
            entity.Property(e => e.Status).HasConversion<string>();

            entity.OwnsOne(e => e.Capacity, capacity =>
            {
                capacity.Property(c => c.Adults).IsRequired();
                capacity.Property(c => c.Children).IsRequired();
            });

            entity.Property(e => e.Amenities)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null!),
                    v => JsonSerializer.Deserialize<List<RoomAmenity>>(v, (JsonSerializerOptions)null!)!);

            entity.Property(e => e.Images)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null!),
                    v => JsonSerializer.Deserialize<List<RoomImage>>(v, (JsonSerializerOptions)null!)!);
        });

        // Booking entity configuration
        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.Status });
            entity.HasIndex(e => new { e.RoomId, e.CheckIn, e.CheckOut });

            entity.Property(e => e.TotalPrice).HasPrecision(10, 2);
            entity.Property(e => e.SpecialRequests).HasMaxLength(500);
            entity.Property(e => e.Status).HasConversion<string>();
            entity.Property(e => e.PaymentStatus).HasConversion<string>();
            entity.Property(e => e.PaymentMethod).HasConversion<string>();

            entity.OwnsOne(e => e.Guests, guests =>
            {
                guests.Property(g => g.Adults).IsRequired();
                guests.Property(g => g.Children).IsRequired();
            });

            entity.HasOne(e => e.User)
                .WithMany(u => u.Bookings)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Room)
                .WithMany(r => r.Bookings)
                .HasForeignKey(e => e.RoomId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // BlockedPeriod entity configuration
        modelBuilder.Entity<BlockedPeriod>(entity =>
        {
            entity.HasIndex(e => new { e.RoomId, e.StartDate, e.EndDate });
            
            entity.Property(e => e.Reason).HasMaxLength(200).IsRequired();
            entity.Property(e => e.CreatedBy).HasMaxLength(100).IsRequired();
            
            entity.HasOne(e => e.Room)
                .WithMany()
                .HasForeignKey(e => e.RoomId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // OptionalBed entity configuration
        modelBuilder.Entity<OptionalBed>(entity =>
        {
            entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Type).HasMaxLength(50).IsRequired();
            entity.Property(e => e.Price).HasPrecision(10, 2);
            
            entity.Property(e => e.SuitableForRoomTypes)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null!),
                    v => JsonSerializer.Deserialize<List<int>>(v, (JsonSerializerOptions)null!)!);
        });

        // Amenity entity configuration
        modelBuilder.Entity<Amenity>(entity =>
        {
            entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Icon).HasMaxLength(50);
            entity.Property(e => e.Category).HasConversion<string>();
            entity.HasIndex(e => new { e.Category, e.DisplayOrder });
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var entries = ChangeTracker.Entries()
            .Where(e => e.Entity is BaseEntity && (e.State == EntityState.Added || e.State == EntityState.Modified));

        foreach (var entry in entries)
        {
            var entity = (BaseEntity)entry.Entity;
            
            if (entry.State == EntityState.Added)
            {
                entity.CreatedAt = DateTime.UtcNow;
            }
            
            entity.UpdatedAt = DateTime.UtcNow;
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}